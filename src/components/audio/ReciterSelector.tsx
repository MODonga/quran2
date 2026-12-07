'use client';

import { useEffect } from 'react';
import { useAudioStore } from '@/store/audio.store';

export default function ReciterSelector() {
    const { reciters, currentReciter, setReciter, fetchReciters, isLoading } = useAudioStore();

    useEffect(() => {
        fetchReciters();
    }, [fetchReciters]);

    // Keep the stored reciter valid if the backend list changed.
    useEffect(() => {
        if (reciters.length > 0 && currentReciter) {
            const exists = reciters.find(r => r.id === currentReciter.id);
            if (!exists) {
                setReciter(reciters[0]);
            }
        } else if (reciters.length > 0 && !currentReciter) {
            setReciter(reciters[0]);
        }
    }, [reciters, currentReciter, setReciter]);

    if (isLoading && reciters.length === 0) {
        return <span className="skeleton h-11 w-44 rounded-[12px]" />;
    }

    return (
        <div className="relative inline-block" dir="rtl">
            <label htmlFor="reciter-select" className="sr-only">اختر القارئ</label>
            <select
                id="reciter-select"
                value={currentReciter?.id || ''}
                onChange={(e) => {
                    const id = Number(e.target.value);
                    const reciter = reciters.find((r) => r.id === id);
                    if (reciter) setReciter(reciter);
                }}
                className="input h-11 cursor-pointer appearance-none pe-9 ps-4 text-[14px]"
            >
                <option value="" disabled>اختر القارئ…</option>
                {reciters.map((reciter) => (
                    <option key={reciter.id} value={reciter.id}>
                        {reciter.name} {reciter.style ? `(${reciter.style})` : ''}
                    </option>
                ))}
            </select>
            <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-ink-3">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                </svg>
            </span>
        </div>
    );
}
