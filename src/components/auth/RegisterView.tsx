'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import AuthShell from '@/components/auth/AuthShell';
import { authApi } from '@/lib/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { getErrorMessage } from '@/lib/errorHelper';

export default function RegisterView() {
    const router = useRouter();
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            router.push('/quran/dashboard');
        }
    }, [isAuthenticated, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await authApi.register({ name, email, password, password_confirmation: password });
            router.push('/login');
        } catch (error) {
            setError(getErrorMessage(error, 'حدث خطأ أثناء التسجيل'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            title="إنشاء حساب جديد"
            subtitle="حساب واحد يفتح الجلسة اليومية والاختبارات والإحصاء."
            footer={
                <Link href="/login" className="font-medium text-pine no-underline hover:underline">
                    لديك حساب بالفعل؟ سجل دخولك
                </Link>
            }
        >
            <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="register-name" className="field-label">الاسم الكامل</label>
                    <input
                        id="register-name"
                        type="text"
                        required
                        autoComplete="name"
                        className="input"
                        placeholder="محمد السيد"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>
                <div>
                    <label htmlFor="register-email" className="field-label">البريد الإلكتروني</label>
                    <input
                        id="register-email"
                        type="email"
                        required
                        dir="ltr"
                        autoComplete="email"
                        className="input text-start"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div>
                    <label htmlFor="register-password" className="field-label">كلمة المرور</label>
                    <input
                        id="register-password"
                        type="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        className="input"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <p className="helper mt-2">8 أحرف على الأقل.</p>
                </div>

                {error && (
                    <p role="alert" className="chip chip-tomato h-auto w-full justify-start px-3 py-2 text-[12px] leading-5">
                        {error}
                    </p>
                )}

                <button type="submit" disabled={loading} className="btn btn-primary w-full font-ui">
                    {loading ? 'جاري التحميل…' : 'تسجيل حساب جديد'}
                </button>
            </form>
        </AuthShell>
    );
}
