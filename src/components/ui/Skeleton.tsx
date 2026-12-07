'use client';

interface SkeletonProps {
    className?: string;
}

/** Paper-soft blocks with a travelling highlight, never a spinner. */
export function Skeleton({ className = '' }: SkeletonProps) {
    return <div aria-hidden className={`skeleton ${className}`} />;
}

export function StatCardSkeleton() {
    return (
        <div className="card flex h-full flex-col justify-between">
            <div className="mb-4 flex items-start justify-between">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-10 w-10 rounded-full" />
            </div>
            <Skeleton className="h-10 w-20" />
        </div>
    );
}

export function LastAyahSkeleton() {
    return (
        <div className="card">
            <div className="mb-6 flex items-center justify-between">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <div className="space-y-3">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="mx-auto h-8 w-3/4" />
            </div>
            <div className="mt-8 flex justify-center">
                <Skeleton className="h-6 w-20 rounded-full" />
            </div>
        </div>
    );
}

export function DetailedStatsSkeleton() {
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="card flex h-64 items-center justify-center lg:col-span-1">
                    <Skeleton className="h-40 w-40 rounded-full" />
                </div>
                <div className="card h-64 lg:col-span-2">
                    <div className="space-y-3">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                        <Skeleton className="h-4 w-2/3" />
                    </div>
                </div>
            </div>
        </div>
    );
}
