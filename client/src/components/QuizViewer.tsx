import React, { useState, useEffect } from 'react';

interface Option {
    id: string;
    text: string;
}

interface Question {
    id: string;
    text: string;
    options: Option[];
}

interface QuizData {
    id: string;
    questions: Question[];
    maxAttempts: number;
}

interface QuizViewerProps {
    quizId: string;
    jwt: string;
    onSuccess: () => void;
}

const QuizViewer: React.FC<QuizViewerProps> = ({ quizId, jwt, onSuccess }) => {
    const [quiz, setQuiz] = useState<QuizData | null>(null);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [results, setResults] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                // We need an endpoint to get quiz questions. 
                // For now, we'll assume the /api/quizzes/:id endpoint returns this.
                const response = await fetch(`http://localhost:3001/api/quizzes/${quizId}`, {
                    headers: { 'Authorization': `Bearer ${jwt}` }
                });
                if (!response.ok) throw new Error('Failed to load quiz questions.');
                const data = await response.json();
                setQuiz(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [quizId, jwt]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch(`http://localhost:3001/api/quizzes/${quizId}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${jwt}`
                },
                body: JSON.stringify({
                    selectedOptionIds: Object.values(selectedAnswers)
                })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Submission failed');

            setResults(data);
            if (data.passed) {
                onSuccess();
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="text-center p-12 text-slate-400">Loading quiz...</div>;
    if (error && !results) return <div className="p-6 bg-red-900/20 border border-red-500/50 rounded-lg text-red-200">{error}</div>;

    if (results) {
        return (
            <div className="bg-slate-900 p-8 rounded-2xl border border-slate-700 text-center animate-in zoom-in duration-300">
                <div className={`text-6xl mb-6 ${results.passed ? 'text-green-500' : 'text-orange-500'}`}>
                    {results.passed ? '🎉' : '⚠️'}
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">
                    {results.passed ? 'You Passed!' : 'Try Again'}
                </h2>
                <p className="text-slate-400 mb-6 text-lg">
                    You scored <span className="text-yellow-500 font-bold">{results.score}%</span>
                    ({results.correctAnswersCount}/{results.totalQuestions} correct)
                </p>

                {!results.passed && (
                    <div className="bg-slate-800 p-4 rounded-lg mb-8 text-sm border border-slate-700">
                        <p className="text-slate-300">Attempts Remaining: <span className="text-white font-bold">{results.attemptsRemaining}</span></p>
                        {results.attemptsRemaining === 0 && (
                            <p className="text-red-400 mt-2 font-bold">You have reached the maximum number of attempts.</p>
                        )}
                    </div>
                )}

                {results.passed ? (
                    <p className="text-green-400 font-medium mb-8">Course progress updated. You can now claim your certificate!</p>
                ) : (
                    results.attemptsRemaining > 0 && (
                        <button
                            onClick={() => { setResults(null); setSelectedAnswers({}); }}
                            className="px-8 py-3 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold rounded-lg"
                        >
                            Retry Quiz
                        </button>
                    )
                )}
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-500">
            {quiz?.questions.map((q, idx) => (
                <fieldset key={q.id} className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg">
                    <legend className="text-xl font-bold text-slate-100 mb-6 flex gap-3">
                        <span className="text-yellow-500">{idx + 1}.</span> {q.text}
                    </legend>
                    <div className="space-y-3">
                        {q.options.map((opt) => (
                            <label
                                key={opt.id}
                                className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all ${selectedAnswers[q.id] === opt.id
                                        ? 'bg-yellow-500/10 border-yellow-500 text-white'
                                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                                    }`}
                            >
                                <input
                                    type="radio"
                                    name={q.id}
                                    value={opt.id}
                                    checked={selectedAnswers[q.id] === opt.id}
                                    onChange={() => setSelectedAnswers(prev => ({ ...prev, [q.id]: opt.id }))}
                                    className="w-5 h-5 accent-yellow-500"
                                    required
                                />
                                <span className="text-lg">{opt.text}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            ))}

            <div className="flex flex-col items-center pt-8">
                {error && <p className="text-red-400 mb-4">{error}</p>}
                <button
                    type="submit"
                    disabled={isSubmitting || Object.keys(selectedAnswers).length !== quiz?.questions.length}
                    className="px-12 py-4 bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-yellow-400 text-slate-950 font-extrabold text-xl rounded-xl shadow-2xl transition-all transform hover:scale-105 active:scale-95"
                >
                    {isSubmitting ? 'Grading...' : 'Submit Answers'}
                </button>
            </div>
        </form>
    );
};

export default QuizViewer;
