'use client';

import AudioPlayer from '@/components/audio/AudioPlayer';
import ReciterSelector from '@/components/audio/ReciterSelector';

interface AyahDisplayProps {
    text: string;
    surah: string;
    surahId: number;
    ayahNumber: number;
}

export default function AyahDisplay({ text, surah, surahId, ayahNumber }: AyahDisplayProps) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[450px] py-16 px-8 md:py-24 md:px-12 text-center bg-amber-50/30 dark:bg-amber-900/5 rounded-3xl border border-amber-100 dark:border-amber-900/20 shadow-sm relative overflow-hidden transition-colors">
            {/* Decorative corners */}
            <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-primary/20 rounded-tr-3xl m-4"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-primary/20 rounded-bl-3xl m-4"></div>

            <div className="w-full flex justify-between items-center mb-8 relative z-10">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary font-ui text-sm border border-primary/10 dark:border-primary/20">
                    سورة {surah}
                </span>
                <ReciterSelector />
            </div>

            <h1 className="font-quran text-4xl md:text-5xl lg:text-5xl text-gray-900 dark:text-white tracking-wide mb-8 z-10 transition-colors" style={{ direction: 'rtl', lineHeight: 1.5 }}>
                {text}
            </h1>

            <div className="w-full max-w-lg mx-auto z-10">
                <AudioPlayer surahId={surahId} ayahNumber={ayahNumber} />
            </div>

            <div className="mt-8 relative z-10">
                <div className="w-10 h-10 rounded-full border-2 border-primary/30 flex items-center justify-center text-primary/70 font-ui text-sm">
                    {ayahNumber}
                </div>
            </div>
        </div>
    );
}
