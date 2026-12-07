'use client';

interface StatCardProps {
    label: string;
    value: string | number;
    icon?: React.ReactNode;
    type?: 'primary' | 'success' | 'default';
    onClick?: () => void;
}

/** One metric per card: 13px label, mono eyebrow tone, display-size numeral. */
export default function StatCard({ label, value, icon, type = 'default', onClick }: StatCardProps) {
    const valueTone =
        type === 'success' ? 'text-sage-ink' : type === 'primary' ? 'text-pine' : 'text-ink';

    return (
        <div
            onClick={onClick}
            className={`card flex h-full flex-col justify-between ${onClick ? 'card-hover cursor-pointer' : ''}`}
        >
            <div className="mb-6 flex items-start justify-between gap-4">
                <span className="font-ui text-[13px] font-medium leading-5 text-ink-2">{label}</span>
                {icon && (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine-tint text-pine">
                        {icon}
                    </span>
                )}
            </div>
            <div className={`font-display text-[40px] font-bold leading-none tnum ${valueTone}`}>{value}</div>
        </div>
    );
}
