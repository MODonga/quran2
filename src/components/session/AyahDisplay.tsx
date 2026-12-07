'use client';

import AudioPlayer from '@/components/audio/AudioPlayer';
import ReciterSelector from '@/components/audio/ReciterSelector';

interface AyahDisplayProps {
    text: string;
    surah: string;
    surahId: number;
    ayahNumber: number;
}

/** The one thing the session is about: the ayah, at display size, on paper-soft. */
export default function AyahDisplay({ text, surah, surahId, ayahNumber }: AyahDisplayProps) {
    return (
        <section className="hero-card border border-hairline bg-surface p-6 md:p-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                <span className="chip chip-pine">{surah.startsWith('سورة') ? surah : `سورة ${surah}`}</span>
                <ReciterSelector />
            </div>

            <div className="rounded-[16px] border border-hairline bg-paper-soft px-4 py-12 md:px-10 md:py-16">
                <p
                    dir="rtl"
                    className="quran-text text-center text-[28px] leading-[2] md:text-[40px] md:leading-[1.9]"
                >
                    {text}
                </p>
            </div>

            <div className="mt-8 flex flex-col gap-6">
                <AudioPlayer surahId={surahId} ayahNumber={ayahNumber} />
                <div className="flex items-center justify-between border-t border-hairline pt-4">
                    <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3">AYAH</span>
                    <span className="font-mono text-[15px] font-medium tnum text-ink">{ayahNumber}</span>
                </div>
            </div>
        </section>
    );
}
