'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { getErrorMessage, getErrorStatus } from '@/lib/errorHelper';
import { formatCountdown } from '@/lib/quiz';
import AuthShell from '@/components/auth/AuthShell';

export default function LoginView() {
    const router = useRouter();
    const { login, isAuthenticated } = useAuthStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Forgot Password States
    const [isForgotMode, setIsForgotMode] = useState(false);
    const [otpArray, setOtpArray] = useState(['', '', '', '', '', '']);
    const [otpStep, setOtpStep] = useState(1); // 1: Email, 2: OTP, 3: New Pass
    const [otpTimer, setOtpTimer] = useState(0);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    useEffect(() => {
        if (isAuthenticated) {
            router.push('/quran/dashboard');
        }
    }, [isAuthenticated, router]);

    // Timer Logic
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (otpTimer > 0) {
            interval = setInterval(() => {
                setOtpTimer(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [otpTimer]);

    const resetForgotState = () => {
        setIsForgotMode(false);
        setOtpStep(1);
        setOtpArray(['', '', '', '', '', '']);
        setOtpTimer(0);
        setError('');
        setNewPassword('');
        setConfirmPassword('');
    };

    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;
        const digit = value.slice(-1);
        setOtpArray((previous) => {
            const next = [...previous];
            next[index] = digit;
            return next;
        });
        if (digit && index < 5) {
            document.getElementById(`otp-${index + 1}`)?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6).replace(/\D/g, '');
        if (!pastedData) return;
        const newArray = [...otpArray];
        pastedData.split('').forEach((char, idx) => { if (idx < 6) newArray[idx] = char; });
        setOtpArray(newArray);
        const focusIndex = Math.min(pastedData.length, 5);
        document.getElementById(`otp-${focusIndex}`)?.focus();
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otpArray[index] && index > 0) {
            document.getElementById(`otp-${index - 1}`)?.focus();
        }
    };

    const startForgotFlow = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await authApi.sendResetCode(email);
            setOtpStep(2);
            setOtpTimer(300); // 5 minutes
        } catch (error) {
            setError(getErrorMessage(error, 'البريد الإلكتروني غير مسجل'));
        } finally {
            setLoading(false);
        }
    };

    const verifyOtp = async () => {
        setError('');
        setLoading(true);
        try {
            await authApi.verifyResetCode(email, otpArray.join(''));
            setOtpStep(3);
        } catch (error) {
            setError(getErrorMessage(error, 'كود غير صحيح أو منتهي الصلاحية'));
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setError('كلمات المرور غير متطابقة');
            return;
        }
        setError('');
        setLoading(true);
        try {
            await authApi.resetPassword({
                email,
                code: otpArray.join(''),
                password: newPassword,
                password_confirmation: confirmPassword
            });
            alert('تم تغيير كلمة المرور بنجاح، يمكنك الآن الدخول');
            resetForgotState();
        } catch (error) {
            setError(getErrorMessage(error, 'حدث خطأ أثناء تغيير كلمة المرور'));
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await authApi.login({ email, password });
            const token = response.token || response.access_token;
            const user = response.user || response.data?.user;

            if (token && user) {
                login(token, user);
                router.push('/quran/dashboard');
            } else {
                setError('استجابة غير متوقعة من السيرفر');
            }
        } catch (error) {
            if (getErrorStatus(error) === 401) {
                setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
            } else {
                setError(getErrorMessage(error, 'حدث خطأ أثناء تسجيل الدخول'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            title={isForgotMode ? 'استعادة كلمة المرور' : 'تسجيل الدخول'}
            subtitle={
                isForgotMode
                    ? 'كود من 6 أرقام على بريدك، ثم كلمة مرور جديدة.'
                    : 'أدخل بريدك وكلمة المرور لمتابعة جلسة اليوم.'
            }
            footer={
                <Link href="/register" className="font-medium text-pine no-underline hover:underline">
                    ليس لديك حساب؟ سجل الآن
                </Link>
            }
        >
            {!isForgotMode ? (
                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="login-email" className="field-label">البريد الإلكتروني</label>
                        <input
                            id="login-email"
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
                        <label htmlFor="login-password" className="field-label">كلمة المرور</label>
                        <input
                            id="login-password"
                            type="password"
                            required
                            autoComplete="current-password"
                            className="input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center justify-end">
                        <button
                            type="button"
                            onClick={() => setIsForgotMode(true)}
                            className="font-ui text-sm font-medium text-pine hover:underline"
                        >
                            نسيت كلمة المرور؟
                        </button>
                    </div>

                    {error && (
                        <p role="alert" className="chip chip-tomato h-auto w-full justify-start px-3 py-2 text-[12px] leading-5">
                            {error}
                        </p>
                    )}

                    <button type="submit" disabled={loading} className="btn btn-primary w-full font-ui">
                        {loading ? 'جاري التحميل…' : 'دخول'}
                    </button>
                </form>
            ) : (
                <div className="space-y-5">
                    {otpStep === 1 && (
                        <form onSubmit={startForgotFlow} className="space-y-5">
                            <p className="body-sm text-ink-2">
                                أدخل بريدك الإلكتروني المسجل وسنرسل كود تحقق من 6 أرقام.
                            </p>
                            <div>
                                <label htmlFor="reset-email" className="field-label">البريد الإلكتروني</label>
                                <input
                                    id="reset-email"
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
                            {error && (
                                <p role="alert" className="chip chip-tomato h-auto w-full justify-start px-3 py-2 text-[12px] leading-5">
                                    {error}
                                </p>
                            )}
                            <button type="submit" disabled={loading} className="btn btn-primary w-full font-ui">
                                {loading ? 'جاري الإرسال…' : 'إرسال كود التحقق'}
                            </button>
                            <button type="button" onClick={resetForgotState} className="btn btn-ghost w-full font-ui">
                                العودة لتسجيل الدخول
                            </button>
                        </form>
                    )}

                    {otpStep === 2 && (
                        <div className="space-y-5">
                            <p className="body-sm text-ink-2">
                                أُرسل الكود إلى
                                <span className="mx-1 font-medium text-ink" dir="ltr">{email}</span>
                            </p>

                            <div className="flex justify-between gap-2" dir="ltr">
                                {otpArray.map((digit, idx) => (
                                    <input
                                        key={idx}
                                        id={`otp-${idx}`}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        placeholder="0"
                                        aria-label={`الرقم ${idx + 1}`}
                                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(idx, e)}
                                        onPaste={handlePaste}
                                        autoFocus={idx === 0}
                                        className="input h-14 w-11 px-0 text-center font-mono text-[20px] tnum"
                                    />
                                ))}
                            </div>

                            <p className={`font-ui text-sm ${otpTimer > 0 ? 'text-ink-2' : 'text-tomato'}`}>
                                {otpTimer > 0 ? `صلاحية الكود: ${formatCountdown(otpTimer)}` : 'انتهت صلاحية الكود'}
                            </p>

                            {error && (
                                <p role="alert" className="chip chip-tomato h-auto w-full justify-start px-3 py-2 text-[12px] leading-5">
                                    {error}
                                </p>
                            )}

                            <div className="space-y-3">
                                <button
                                    type="button"
                                    onClick={verifyOtp}
                                    disabled={loading || otpArray.some((d) => !d)}
                                    className="btn btn-primary w-full font-ui"
                                >
                                    {loading ? 'جاري التحقق…' : 'التحقق من الكود'}
                                </button>
                                <button type="button" onClick={() => setOtpStep(1)} className="btn btn-secondary w-full font-ui">
                                    تغيير البريد أو إعادة الإرسال
                                </button>
                            </div>
                        </div>
                    )}

                    {otpStep === 3 && (
                        <form onSubmit={handleResetPassword} className="space-y-5">
                            <p className="body-sm text-ink-2">أدخل كلمة المرور الجديدة.</p>
                            <div>
                                <label htmlFor="new-password" className="field-label">كلمة المرور الجديدة</label>
                                <input
                                    id="new-password"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    className="input"
                                    placeholder="••••••••"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                />
                            </div>
                            <div>
                                <label htmlFor="confirm-password" className="field-label">تأكيد كلمة المرور</label>
                                <input
                                    id="confirm-password"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    className="input"
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </div>
                            {error && (
                                <p role="alert" className="chip chip-tomato h-auto w-full justify-start px-3 py-2 text-[12px] leading-5">
                                    {error}
                                </p>
                            )}
                            <button type="submit" disabled={loading} className="btn btn-primary w-full font-ui">
                                {loading ? 'جاري التغيير…' : 'تحديث كلمة المرور'}
                            </button>
                        </form>
                    )}
                </div>
            )}
        </AuthShell>
    );
}
