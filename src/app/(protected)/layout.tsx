'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { isAuthenticated, initialize } = useAuthStore();
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        initialize();
        setHydrated(true);
    }, [initialize]);

    useEffect(() => {
        if (hydrated && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, hydrated, router]);

    if (!hydrated || !isAuthenticated) {
        return <div className="flex h-screen items-center justify-center font-ui">جاري التحميل...</div>;
    }

    return <>{children}</>;
}
