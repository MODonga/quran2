'use client';

interface StatCardProps {
    label: string;
    value: string | number;
    icon?: React.ReactNode;
    type?: 'primary' | 'success' | 'default';
    onClick?: () => void;
}

export default function StatCard({ label, value, icon, type = 'default', onClick }: StatCardProps) {
    const textColors = {
        primary: 'text-primary',
        success: 'text-green-600 dark:text-emerald-400',
        default: 'text-gray-900 dark:text-white',
    };

    return (
        <div
            onClick={onClick}
            className={`rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col justify-between h-full transition-colors group hover:shadow-md duration-200 ${onClick ? 'cursor-pointer' : ''}`}
        >
            <div className="flex justify-between items-start mb-6">
                <span className="text-gray-500 dark:text-gray-400 text-sm font-medium font-ui">{label}</span>
                {icon && (
                    <div className={`p-2.5 rounded-xl ${type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-emerald-400' : 'bg-primary/5 text-primary'} group-hover:scale-110 transition-transform`}>
                        {icon}
                    </div>
                )}
            </div>

            <div className={`text-4xl font-bold font-ui ${textColors[type]} tracking-tight`}>
                {value}
            </div>
        </div>
    );
}
