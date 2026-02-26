import React from 'react';

export interface ModuleSummary {
    id: string;
    title: string;
    type: 'VIDEO' | 'TEXT' | 'QUIZ';
    order: number;
    completed: boolean;
}

interface SidebarProps {
    courseTitle: string;
    modules: ModuleSummary[];
    activeModuleId: string | null;
    onSelectModule: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ courseTitle, modules, activeModuleId, onSelectModule }) => {
    return (
        <div className="w-80 h-full border-r border-slate-800 flex flex-col bg-slate-900/50">
            <div className="p-6 border-b border-slate-800">
                <h2 className="text-xl font-bold text-slate-100 uppercase tracking-tighter">Course</h2>
                <p className="text-sm text-yellow-500 font-medium truncate">{courseTitle}</p>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
                {modules.sort((a, b) => a.order - b.order).map((module) => (
                    <button
                        key={module.id}
                        onClick={() => onSelectModule(module.id)}
                        className={`w-full text-left p-3 rounded-lg transition-all flex items-center justify-between group ${activeModuleId === module.id
                                ? 'bg-slate-800 border-l-4 border-yellow-500 shadow-md'
                                : 'hover:bg-slate-800/50 border-l-4 border-transparent'
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <span className={`text-xs p-1 rounded font-bold ${module.type === 'QUIZ' ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-700 text-slate-400'
                                }`}>
                                {module.type === 'VIDEO' ? '🎥' : module.type === 'QUIZ' ? '📝' : '📄'}
                            </span>
                            <span className={`text-sm font-medium ${activeModuleId === module.id ? 'text-slate-100' : 'text-slate-400'
                                }`}>
                                {module.title}
                            </span>
                        </div>

                        {module.completed && (
                            <span className="text-green-500 animate-in fade-in zoom-in duration-300">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            </span>
                        )}
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 uppercase tracking-widest text-center">
                Progress Syncing...
            </div>
        </div>
    );
};

export default Sidebar;
