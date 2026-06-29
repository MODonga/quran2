'use client';

import { useEffect, useRef, useState } from 'react';
import { useAudioStore } from '@/store/audio.store';

interface AudioPlayerProps {
    surahId: number;
    ayahNumber: number;
    autoplay?: boolean;
}

export default function AudioPlayer({ surahId, ayahNumber, autoplay = false }: AudioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const { audioUrl, isPlaying, togglePlay, loadAudio, currentReciter, isLoading, error } = useAudioStore();
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);

    // Load audio when ayah or reciter changes
    useEffect(() => {
        loadAudio(surahId, ayahNumber);
    }, [surahId, ayahNumber, currentReciter, loadAudio]);

    // Sync state with HTML audio element
    useEffect(() => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.play().catch(() => togglePlay(false));
            } else {
                audioRef.current.pause();
            }
        }
    }, [isPlaying, audioUrl, togglePlay]);

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            const current = audioRef.current.currentTime;
            const total = audioRef.current.duration;
            if (total && !isNaN(total)) {
                setProgress((current / total) * 100);
            }
        }
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
            if (autoplay) togglePlay(true);
        }
    };

    const handleEnded = () => {
        togglePlay(false);
        setProgress(0);
    };

    const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = (Number(e.target.value) / 100) * duration;
        if (audioRef.current) {
            audioRef.current.currentTime = time;
            setProgress(Number(e.target.value));
        }
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    if (error) return <div className="text-red-500 text-xs font-ui mt-2">{error}</div>;

    return (
        <div className="w-full bg-gray-50/50 rounded-2xl p-4 mt-6 border border-gray-100/50 backdrop-blur-sm" dir="rtl">
            <audio
                ref={audioRef}
                src={audioUrl || undefined}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={handleEnded}
            />

            <div className="flex items-center gap-4">
                {/* Play/Pause Button */}
                <button
                    onClick={() => togglePlay()}
                    disabled={isLoading || !audioUrl}
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-sm ${isPlaying ? 'bg-primary text-white scale-105' : 'bg-white text-primary hover:bg-gray-50'
                        }`}
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    ) : isPlaying ? (
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                        </svg>
                    ) : (
                        <svg className="w-6 h-6 translate-x-[-1px]" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    )}
                </button>

                <div className="flex-grow">
                    {/* Progress Bar */}
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={isNaN(progress) ? 0 : progress}
                        onChange={seek}
                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                    <div className="flex justify-between mt-1 text-[10px] text-gray-400 font-mono">
                        <span>{formatTime(((isNaN(progress) ? 0 : progress) / 100) * (isNaN(duration) ? 0 : duration))}</span>
                        <span>{formatTime(isNaN(duration) ? 0 : duration)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
