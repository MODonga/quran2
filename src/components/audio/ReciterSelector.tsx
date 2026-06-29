'use client';

import { useEffect } from 'react';
import { useAudioStore } from '@/store/audio.store';

export default function ReciterSelector() {
    const { reciters, currentReciter, setReciter, fetchReciters, isLoading } = useAudioStore();

    useEffect(() => {
        // Force fetch if we have fewer than expected reciters (e.g. stale cache)
        // or just fetch to be sure we have the latest.
        // We can check if list is empty or small.
        fetchReciters();
    }, [fetchReciters]);

    // Validate currentReciter
    useEffect(() => {
        if (reciters.length > 0 && currentReciter) {
            const exists = reciters.find(r => r.id === currentReciter.id);
            if (!exists) {
                // If persisted reciter doesn't exist in new list (e.g. DB reset), select the first one
                setReciter(reciters[0]);
            }
        } else if (reciters.length > 0 && !currentReciter) {
            setReciter(reciters[0]);
        }
    }, [reciters, currentReciter, setReciter]);

    if (isLoading && reciters.length === 0) {
        return <div className="animate-pulse h-10 w-48 bg-gray-100 rounded-lg"></div>;
    }

    return (
        <div className="relative inline-block text-right" dir="rtl">
            <select
                value={currentReciter?.id || ''}
                onChange={(e) => {
                    const id = Number(e.target.value);
                    const reciter = reciters.find((r) => r.id === id);
                    if (reciter) setReciter(reciter);
                }}
                className="appearance-none bg-white border border-gray-200 text-gray-700 py-2 px-4 pr-10 rounded-xl font-ui text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer shadow-sm"
            >
                <option value="" disabled>اختر القارئ...</option>
                {reciters.map((reciter) => (
                    <option key={reciter.id} value={reciter.id}>
                        {reciter.name} {reciter.style ? `(${reciter.style})` : ''}
                    </option>
                ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-3 text-gray-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
            </div>
        </div>
    );
}
