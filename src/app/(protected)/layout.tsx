'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAuthStore } from '@/store/auth.store';
import { useIsClient } from '@/lib/useIsClient';

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const isClient = useIsClient();

    useEffect(() => {
        if (isClient && !isAuthenticated) {
            router.replace('/login');
        }
    }, [isClient, isAuthenticated, router]);

    if (!isClient || !isAuthenticated) {
        return <div className="flex h-screen items-center justify-center font-ui">جاري التحميل...</div>;
    }

    return <>{children}</>;
}
