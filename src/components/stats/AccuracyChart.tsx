'use client';

interface AccuracyChartProps {
    percentage: number;
}

export default function AccuracyChart({ percentage }: AccuracyChartProps) {
    const radius = 85;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="flex flex-col items-center">
            <div className="relative h-48 w-48">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 192 192" aria-hidden>
                    <circle
                        cx="96"
                        cy="96"
                        r={radius}
                        fill="transparent"
                        stroke="var(--pine-tint)"
                        strokeWidth="12"
                    />
                    <circle
                        cx="96"
                        cy="96"
                        r={radius}
                        fill="transparent"
                        stroke="var(--pine)"
                        strokeWidth="12"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-[40px] font-bold leading-none tnum text-ink">{percentage}%</span>
                    <span className="caption mt-2">نسبة الإتقان</span>
                </div>
            </div>

            <p className="body-sm mt-6 max-w-[26ch] text-center text-ink-2">
                {percentage >= 90
                    ? 'أداء ممتاز. حافظ على نفس الوتيرة.'
                    : percentage >= 70
                      ? 'أداء جيد. مراجعة بضع آيات ترفع الإتقان.'
                      : 'تحتاج إلى تكثيف المراجعة لرفع الدقة.'}
            </p>
        </div>
    );
}
