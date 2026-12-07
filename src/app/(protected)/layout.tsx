'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import AppNav from '@/components/ui/AppNav';
import { useAuthStore } from '@/store/auth.store';
import { useIsClient } from '@/lib/useIsClient';

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const status = useAuthStore((state) => state.status);
    const bootstrap = useAuthStore((state) => state.bootstrap);
    const isClient = useIsClient();

    useEffect(() => {
        void bootstrap();
    }, [bootstrap]);

    useEffect(() => {
        // Only redirect once the session cookie has actually been checked.
        if (isClient && status === 'guest') {
            router.replace('/login');
        }
    }, [isClient, status, router]);

    if (!isClient || !isAuthenticated) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-paper">
                <div className="w-full max-w-md space-y-3 px-6">
                    <div className="skeleton h-4 w-1/3" />
                    <div className="skeleton h-10 w-full" />
                    <div className="skeleton h-10 w-5/6" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-paper">
            <AppNav />
            <main className="shell py-8 md:py-12">{children}</main>
        </div>
    );
}
