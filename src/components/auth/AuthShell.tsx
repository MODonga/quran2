import Link from 'next/link';
import { ReactNode } from 'react';

/**
 * Auth layout: a paper form column and a dark chapter-break panel with one
 * ayah. One dark section per page, the form stays on paper.
 */
export default function AuthShell({
    title,
    subtitle,
    children,
    footer,
}: {
    title: string;
    subtitle: string;
    children: ReactNode;
    footer?: ReactNode;
}) {
    return (
        <div className="min-h-screen bg-paper">
            <header className="nav-glass">
                <div className="shell flex h-16 items-center justify-between">
                    <Link href="/" className="font-display text-[20px] font-bold leading-none text-ink no-underline">
                        منصة حفظ القرآن
                    </Link>
                    <Link href="/" className="btn btn-ghost no-underline">
                        الرئيسية
                    </Link>
                </div>
            </header>

            <div className="shell grid items-start gap-10 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,420px)] md:items-center md:gap-16 md:py-16">
                <div className="dark-section order-2 flex flex-col justify-between gap-10 rounded-[28px] p-8 md:min-h-[460px] md:p-10">
                    <p className="eyebrow mb-5 text-sage">جلسة اليوم</p>
                    <p className="quran-text mb-6 text-[26px] leading-[2] text-ink-text md:text-[30px]">
                        وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا
                    </p>
                    <div className="border-t border-ink-hairline pt-5">
                        <p className="body-sm text-ink-text-2">
                            آية واحدة في وقتها، اختبار قصير بعدها، ثم إحصاء يوضح ما ثبت وما يحتاج مراجعة.
                        </p>
                        <span className="chip chip-sage mt-5">سورة المزمل · 4</span>
                    </div>
                </div>

                <div className="order-1">
                    <div className="card hero-card">
                        <p className="eyebrow-ar mb-3">أهلًا بك</p>
                        <h1 className="h1 mb-2">{title}</h1>
                        <p className="body-sm mb-8 text-ink-2">{subtitle}</p>
                        {children}
                    </div>
                    {footer && <div className="mt-6 text-center font-ui text-sm text-ink-2">{footer}</div>}
                </div>
            </div>
        </div>
    );
}
