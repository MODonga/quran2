interface LastAyahCardProps {
    surah: string;
    ayahText: string;
    ayahNumber: number;
}

export default function LastAyahCard({ surah, ayahText, ayahNumber }: LastAyahCardProps) {
    return (
        <section className="card">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="eyebrow-ar mb-1">آخر آية محفوظة</p>
                    <h2 className="h2">من حيث توقفت</h2>
                </div>
                {surah && <span className="chip chip-pine">{surah.startsWith('سورة') ? surah : `سورة ${surah}`}</span>}
            </div>

            <div className="rounded-[16px] border border-hairline bg-paper-soft px-5 py-8 md:px-8 md:py-10">
                <p dir="rtl" className="quran-text text-center text-[24px] md:text-[30px]">
                    {ayahText}
                </p>
            </div>

            <div className="mt-5 flex items-center justify-between">
                <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3">AYAH</span>
                <span className="font-mono text-[15px] font-medium tnum text-ink">{ayahNumber}</span>
            </div>
        </section>
    );
}
