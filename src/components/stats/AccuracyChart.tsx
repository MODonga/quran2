'use client';

interface AccuracyChartProps {
    percentage: number;
}

export default function AccuracyChart({ percentage }: AccuracyChartProps) {
    const strokeDasharray = 534; // 2 * PI * 85 (approx)
    const strokeDashoffset = strokeDasharray - (percentage / 100) * strokeDasharray;

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-48 h-48">
                {/* Background Ring */}
                <svg className="w-full h-full transform -rotate-90">
                    <circle
                        cx="96"
                        cy="96"
                        r="85"
                        fill="transparent"
                        stroke="currentColor"
                        strokeWidth="12"
                        className="text-gray-100"
                    />
                    {/* Progress Ring */}
                    <circle
                        cx="96"
                        cy="96"
                        r="85"
                        fill="transparent"
                        stroke="currentColor"
                        strokeWidth="12"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className="text-primary transition-all duration-1000 ease-out"
                    />
                </svg>
                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-gray-900">{percentage}%</span>
                    <span className="text-xs text-gray-400 font-ui uppercase tracking-widest mt-1">نسبة الإتقان</span>
                </div>
            </div>

            <div className="mt-6 text-center">
                <p className="text-sm font-ui text-gray-500">
                    {percentage >= 90 ? 'أداء ممتاز! استمر على هذا المستوى.' :
                        percentage >= 70 ? 'أداء جيد، مراجعة بضع آيات ستزيد من إتقانك.' :
                            'تحتاج إلى تكثيف المراجعة لزيادة دقة الحفظ.'}
                </p>
            </div>
        </div>
    );
}
