import React, { useEffect, useState, useCallback } from 'react';
import Sidebar from './Sidebar';
import type { ModuleSummary } from './Sidebar';
import VideoPlayer from './VideoPlayer';
import MarkdownReader from './MarkdownReader';
import QuizViewer from './QuizViewer';
import CertificateDownload from './CertificateDownload';

interface CourseData {
    id: string;
    title: string;
    modules: any[];
}

interface CourseLayoutProps {
    jwt: string;
}

const CourseLayout: React.FC<CourseLayoutProps> = ({ jwt }) => {
    const [course, setCourse] = useState<CourseData | null>(null);
    const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showQuiz, setShowQuiz] = useState(false);

    const fetchCourseData = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:3001/api/courses', {
                headers: {
                    'Authorization': `Bearer ${jwt}`
                }
            });

            if (!response.ok) throw new Error('Failed to load course material.');

            const data = await response.json();
            if (data.length > 0) {
                setCourse(data[0]);
                // Only set active module if not already set to avoid resetting user position on re-fetch
                if (!activeModuleId && data[0].modules.length > 0) {
                    setActiveModuleId(data[0].modules[0].id);
                }
            } else {
                setError('No courses found for your account.');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [jwt, activeModuleId]);

    useEffect(() => {
        if (jwt) fetchCourseData();
    }, [jwt, fetchCourseData]);

    const handleModuleSelect = (id: string) => {
        setActiveModuleId(id);
        setShowQuiz(false); // Reset quiz view when switching modules
    };

    const activeModule = course?.modules.find(m => m.id === activeModuleId);
    const isCourseComplete = course?.modules.every(m => m.completed) || false;

    if (loading) {
        return (
            <div className="flex h-[700px] w-full items-center justify-center bg-slate-900 rounded-xl">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500"></div>
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="p-8 bg-red-900/20 border border-red-500/50 rounded-xl text-red-200">
                <h3 className="text-xl font-bold mb-2">Error Loading Course</h3>
                <p>{error || 'An unknown error occurred.'}</p>
            </div>
        );
    }

    return (
        <div className="flex h-[800px] w-full bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl transition-all">
            <Sidebar
                courseTitle={course.title}
                modules={course.modules as ModuleSummary[]}
                activeModuleId={activeModuleId}
                onSelectModule={handleModuleSelect}
            />

            <main className="flex-1 overflow-y-auto bg-slate-950 p-8">
                {activeModule ? (
                    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <header className="border-b border-slate-800 pb-6 flex justify-between items-start">
                            <div>
                                <span className="text-xs font-bold text-yellow-500 uppercase tracking-widest px-2 py-1 bg-yellow-500/10 rounded mb-4 inline-block">
                                    Module {activeModule.order}
                                </span>
                                <h1 className="text-4xl font-extrabold text-white">{activeModule.title}</h1>
                            </div>
                            {activeModule.completed && (
                                <div className="flex items-center gap-2 text-green-500 font-bold bg-green-500/10 px-3 py-1 rounded-full text-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    COMPLETED
                                </div>
                            )}
                        </header>

                        <div className="content-area min-h-[400px]">
                            {activeModule.type === 'VIDEO' && (
                                <VideoPlayer url={activeModule.content} />
                            )}
                            {activeModule.type === 'TEXT' && (
                                <MarkdownReader content={activeModule.content} />
                            )}
                            {activeModule.type === 'QUIZ' && (
                                !showQuiz ? (
                                    <div className="bg-slate-900 p-12 rounded-2xl border border-dotted border-slate-700 text-center space-y-4 shadow-inner">
                                        <div className="text-6xl mb-4">📝</div>
                                        <h2 className="text-3xl font-bold text-white">Final Knowledge Check</h2>
                                        <p className="text-slate-400 max-w-md mx-auto text-lg leading-relaxed">
                                            You must achieve a <span className="text-yellow-500 font-bold">100% score</span> to verify your mastery and unlock the official certificate.
                                        </p>
                                        <button
                                            onClick={() => setShowQuiz(true)}
                                            className="mt-8 px-12 py-4 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black text-xl rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-xl"
                                        >
                                            START ASSESSMENT
                                        </button>
                                    </div>
                                ) : (
                                    <QuizViewer
                                        quizId={activeModule.quiz?.id}
                                        jwt={jwt}
                                        onSuccess={fetchCourseData}
                                    />
                                )
                            )}
                        </div>

                        <div className="mt-16 flex flex-col items-center gap-8">
                            {isCourseComplete && (
                                <div className="w-full animate-in zoom-in duration-700 slide-in-from-top-4">
                                    <div className="bg-yellow-500/5 border-2 border-yellow-500/20 rounded-2xl p-8 flex flex-col items-center">
                                        <h3 className="text-2xl font-bold text-white mb-6">Congratulations! You have finished the course.</h3>
                                        <CertificateDownload courseId={course.id} jwt={jwt} />
                                    </div>
                                </div>
                            )}

                            <footer className="w-full pt-8 border-t border-slate-800 flex justify-between items-center text-sm text-slate-500">
                                <p>Lesson {activeModule.order} of {course.modules.length}</p>
                                <div className="flex gap-6">
                                    <button
                                        disabled={activeModule.order === 1}
                                        className="hover:text-slate-100 disabled:opacity-30 disabled:cursor-not-allowed font-medium"
                                        onClick={() => handleModuleSelect(course.modules.find(m => m.order === activeModule.order - 1).id)}
                                    >
                                        &larr; Previous
                                    </button>
                                    <button
                                        disabled={activeModule.order === course.modules.length}
                                        className="text-yellow-500 font-black hover:text-yellow-400 disabled:opacity-30 disabled:cursor-not-allowed"
                                        onClick={() => handleModuleSelect(course.modules.find(m => m.order === activeModule.order + 1).id)}
                                    >
                                        Next Lesson &rarr;
                                    </button>
                                </div>
                            </footer>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">
                        Select a module to begin learning.
                    </div>
                )}
            </main>
        </div>
    );
};

export default CourseLayout;
