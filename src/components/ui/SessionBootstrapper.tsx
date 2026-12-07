'use client';

import { useEffect } from 'react';

import { useAuthStore } from '@/store/auth.store';

/** Reads the session cookie once per page load so stores know who is signed in. */
export default function SessionBootstrapper() {
    const bootstrap = useAuthStore((state) => state.bootstrap);

    useEffect(() => {
        void bootstrap();
    }, [bootstrap]);

    return null;
}
