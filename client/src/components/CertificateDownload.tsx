import React, { useState } from 'react';

interface CertificateDownloadProps {
    courseId: string;
    jwt: string;
}

const CertificateDownload: React.FC<CertificateDownloadProps> = ({ courseId, jwt }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDownload = async () => {
        setIsGenerating(true);
        setError(null);

        try {
            const response = await fetch(`http://localhost:3001/api/courses/${courseId}/certificate`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${jwt}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to generate certificate.');
            }

            // Handle binary stream
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Certificate_${courseId}.pdf`);
            document.body.appendChild(link);
            link.click();

            // Cleanup
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex flex-col items-center">
            <button
                onClick={handleDownload}
                disabled={isGenerating}
                className="group relative px-8 py-4 bg-gradient-to-r from-yellow-600 to-yellow-400 hover:from-yellow-500 hover:to-yellow-300 text-slate-950 font-black rounded-xl shadow-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-70 flex items-center gap-3 overflow-hidden"
            >
                <span className="text-2xl animate-bounce">🏆</span>
                <span>{isGenerating ? 'GENERATE ENGINE...' : 'DOWNLOAD CERTIFICATE'}</span>

                {/* Subtle shine effect */}
                <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-40 group-hover:animate-shine" />
            </button>

            {error && <p className="mt-4 text-red-400 text-sm font-medium">{error}</p>}

            <p className="mt-4 text-xs text-slate-500 uppercase tracking-widest font-bold">
                Verified Digital Credential
            </p>
        </div>
    );
};

export default CertificateDownload;
