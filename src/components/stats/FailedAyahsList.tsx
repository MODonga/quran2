'use client';

import { FailedAyah } from '@/lib/dashboard.api';

interface FailedAyahsListProps {
    ayahs: FailedAyah[];
}

export default function FailedAyahsList({ ayahs = [] }: FailedAyahsListProps) {
    if (!ayahs || ayahs.length === 0) {
        return (
            <div className="card flex h-full flex-col items-center justify-center text-center">
                <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[rgba(161,181,139,0.2)] text-sage-ink">
                    <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </span>
                <h3 className="h2 mb-2">لا آيات متعثرة</h3>
                <p className="body-sm text-ink-2">كل ما حفظت ثابت حتى الآن.</p>
            </div>
        );
    }

    return (
        <div className="card h-full">
            <div className="mb-5 flex items-center justify-between">
                <div>
                    <p className="eyebrow-ar mb-1">تحتاج مراجعة</p>
                    <h2 className="h2">آيات تعثرت فيها</h2>
                </div>
                <span className="chip chip-neutral tnum">{ayahs.length}</span>
            </div>

            <div>
                {ayahs.map((ayah, index) => (
                    <div key={index} className="list-row">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper-soft font-mono text-[12px] tnum text-ink-2">
                            {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="font-ui text-[15px] font-semibold text-ink">{ayah.surah.startsWith('سورة') ? ayah.surah : `سورة ${ayah.surah}`}</p>
                            <p className="caption">آية {ayah.ayah_number}</p>
                        </div>
                        <div className="text-end">
                            <p className="font-display text-[20px] font-bold leading-none tnum text-tomato">{ayah.fails}</p>
                            <p className="caption">مرات التعثر</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
