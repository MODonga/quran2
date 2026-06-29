'use client';

interface EmptyStateProps {
    title: string;
    message: string;
    icon?: string;
    action?: React.ReactNode;
}

export function EmptyState({ title, message, icon = '📖', action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center transition-colors">
            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center text-4xl mb-6 shadow-inner transition-colors">
                {icon}
            </div>
            <h3 className="text-xl font-bold font-ui text-gray-900 dark:text-white mb-2">{title}</h3>
            <p className="text-gray-500 dark:text-gray-400 font-ui max-w-xs mx-auto mb-8">{message}</p>
            {action}
        </div>
    );
}

interface ErrorStateProps {
    message: string;
    onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center transition-colors">
            <div className="w-20 h-20 bg-red-50 dark:bg-red-900/10 text-red-50 text-red-500 dark:text-red-400 rounded-full flex items-center justify-center text-4xl mb-6 shadow-inner border border-red-100 dark:border-red-900/30 transition-colors">
                ⚠️
            </div>
            <h3 className="text-xl font-bold font-ui text-gray-900 dark:text-white mb-2 font-bold">عذراً، حدث خطأ</h3>
            <p className="text-red-500 dark:text-red-400 font-ui max-w-xs mx-auto mb-8">{message}</p>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="px-8 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold font-ui text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm"
                >
                    إعادة المحاولة
                </button>
            )}
        </div>
    );
}
