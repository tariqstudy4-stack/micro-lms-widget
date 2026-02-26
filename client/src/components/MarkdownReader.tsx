import React from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownReaderProps {
    content: string;
}

const MarkdownReader: React.FC<MarkdownReaderProps> = ({ content }) => {
    return (
        <div className="prose prose-invert prose-yellow max-w-none">
            <ReactMarkdown
                components={{
                    h1: ({ node, ...props }) => <h1 className="text-3xl font-bold text-yellow-500 mb-6 border-b border-slate-700 pb-2" {...props} />,
                    h2: ({ node, ...props }) => <h2 className="text-2xl font-semibold text-slate-100 mt-8 mb-4" {...props} />,
                    p: ({ node, ...props }) => <p className="text-slate-300 leading-relaxed mb-4" {...props} />,
                    ul: ({ node, ...props }) => <ul className="list-disc list-inside space-y-2 mb-4 text-slate-300" {...props} />,
                    li: ({ node, ...props }) => <li className="ml-4" {...props} />,
                    code: ({ node, ...props }) => <code className="bg-slate-800 text-yellow-400 px-1.5 py-0.5 rounded font-mono text-sm" {...props} />,
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
};

export default MarkdownReader;
