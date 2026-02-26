import React from 'react';

interface VideoPlayerProps {
    url: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ url }) => {
    return (
        <div className="w-full h-full flex flex-col items-center">
            <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-xl border border-slate-700">
                <iframe
                    className="absolute top-0 left-0 w-full h-full"
                    src={url}
                    title="Module Video"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                ></iframe>
            </div>
        </div>
    );
};

export default VideoPlayer;
