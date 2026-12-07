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

    if (error) {
        // The API says "Recitation not found." when a surah has no audio yet.
        return (
            <div className="flex items-center gap-3 rounded-[16px] border border-hairline bg-paper-soft px-4 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-ink-3">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 18V6l10-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zm10-2a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </span>
                <p className="helper">لا يتوفر تسجيل صوتي لهذه الآية الآن.</p>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-4 rounded-[16px] border border-hairline bg-paper-soft px-4 py-3" dir="rtl">
            <audio
                ref={audioRef}
                src={audioUrl || undefined}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={handleEnded}
            />

            <button
                onClick={() => togglePlay()}
                disabled={isLoading || !audioUrl}
                aria-label={isPlaying ? 'إيقاف التلاوة' : 'تشغيل التلاوة'}
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isPlaying ? 'bg-pine text-[#FFFEF8]' : 'bg-surface text-pine hover:bg-pine-tint'
                }`}
            >
                {isLoading ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-pine border-t-transparent" />
                ) : isPlaying ? (
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                    </svg>
                ) : (
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                        <path d="M8 5v14l11-7z" />
                    </svg>
                )}
            </button>

            <div className="flex-grow">
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={isNaN(progress) ? 0 : progress}
                    onChange={seek}
                    aria-label="موضع التلاوة"
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--hairline-strong)] accent-[var(--pine)]"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] tnum text-ink-3">
                    <span>{formatTime(((isNaN(progress) ? 0 : progress) / 100) * (isNaN(duration) ? 0 : duration))}</span>
                    <span>{formatTime(isNaN(duration) ? 0 : duration)}</span>
                </div>
            </div>
        </div>
    );
}
