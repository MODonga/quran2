'use client';

import { ReactNode } from 'react';

interface EmptyStateProps {
    title: string;
    message: string;
    icon?: ReactNode;
    action?: ReactNode;
}

const DefaultIcon = (
    <svg className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
);

/** 96px paper-soft circle, a serif one-liner, one sentence, one action. */
export function EmptyState({ title, message, icon, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-paper-soft text-ink-2">
                {icon ?? DefaultIcon}
            </div>
            <h3 className="h2 mb-3 max-w-[26ch]">{title}</h3>
            <p className="body-sm mx-auto mb-8 max-w-[42ch] text-ink-2">{message}</p>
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
        <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[rgba(214,47,46,0.1)] text-tomato">
                <svg className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
            </div>
            <h3 className="h2 mb-3">تعذّر إكمال الطلب</h3>
            <p className="body-sm mx-auto mb-8 max-w-[42ch] text-ink-2">{message}</p>
            {onRetry && (
                <button onClick={onRetry} className="btn btn-secondary font-ui">
                    إعادة المحاولة
                </button>
            )}
        </div>
    );
}
