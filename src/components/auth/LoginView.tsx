'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { getErrorMessage } from '@/lib/errorHelper';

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
        const firstEmptyIndex = otpArray.findIndex(digit => !digit);
        const targetIndex = (firstEmptyIndex !== -1 && firstEmptyIndex < index) ? firstEmptyIndex : index;
        const newArray = [...otpArray];
        newArray[targetIndex] = value.slice(-1);
        setOtpArray(newArray);
        if (value && targetIndex < 5) {
            document.getElementById(`otp-${targetIndex + 1}`)?.focus();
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
        } catch (err: any) {
            setError(err.response?.data?.message || 'البريد الإلكتروني غير مسجل');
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
        } catch (err: any) {
            setError(err.response?.data?.message || 'كود غير صحيح أو منتهي الصلاحية');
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
        } catch (err: any) {
            setError(err.response?.data?.message || 'حدث خطأ أثناء تغيير كلمة المرور');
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
        } catch (err: any) {
            if (err.response?.status === 401) {
                setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
            } else {
                setError(getErrorMessage(err, 'حدث خطأ أثناء تسجيل الدخول'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 transition-colors py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div>
                    <h2 className="text-center text-3xl font-extrabold text-gray-900 dark:text-white font-ui">
                        {isForgotMode ? 'استعادة كلمة المرور' : 'تسجيل الدخول'}
                    </h2>
                </div>

                {!isForgotMode ? (
                    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                        <div className="space-y-4">
                            <div>
                                <input
                                    type="email"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-ui"
                                    placeholder="البريد الإلكتروني"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-ui"
                                    placeholder="كلمة المرور"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end">
                            <button
                                type="button"
                                onClick={() => setIsForgotMode(true)}
                                className="text-sm font-medium text-primary hover:text-emerald-500 transition-colors"
                            >
                                نسيت كلمة المرور؟
                            </button>
                        </div>

                        {error && <div className="text-red-500 text-sm text-center font-ui font-bold">{error}</div>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-primary hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary font-ui disabled:opacity-50 transition-all font-bold shadow-lg shadow-primary/20"
                        >
                            {loading ? 'جاري التحميل...' : 'دخول'}
                        </button>

                        <div className="text-center font-ui text-sm">
                            <Link href="/register" className="font-medium text-primary hover:text-emerald-500 transition-colors">
                                ليس لديك حساب؟ سجل الآن
                            </Link>
                        </div>
                    </form>
                ) : (
                    <div className="mt-8 space-y-6">
                        {otpStep === 1 && (
                            <form onSubmit={startForgotFlow} className="space-y-5">
                                <p className="text-gray-500 dark:text-gray-400 text-sm text-center leading-relaxed">
                                    أدخل بريدك الإلكتروني المسجل وسنقوم بإرسال كود التحقق إليك.
                                </p>
                                <input
                                    type="email"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-ui"
                                    placeholder="البريد الإلكتروني"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                {error && <div className="text-red-500 text-sm text-center font-bold px-4 py-2 bg-red-50 rounded-lg">{error}</div>}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-primary hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-primary/20"
                                >
                                    {loading ? 'جاري الإرسال...' : 'إرسال كود التحقق'}
                                </button>
                                <button
                                    onClick={resetForgotState}
                                    className="w-full text-center text-sm text-gray-500 hover:text-primary transition-colors"
                                >
                                    العودة لتسجيل الدخول
                                </button>
                            </form>
                        )}

                        {otpStep === 2 && (
                            <div className="space-y-6 text-center">
                                <p className="text-gray-500 dark:text-gray-400 text-sm">
                                    تم إرسال الكود لبريدك: <br />
                                    <span className="text-gray-900 dark:text-white font-bold">{email}</span>
                                </p>

                                <div className="flex justify-center gap-2" dir="ltr">
                                    {otpArray.map((digit, idx) => (
                                        <input
                                            key={idx}
                                            id={`otp-${idx}`}
                                            type="text"
                                            maxLength={1}
                                            value={digit}
                                            placeholder="0"
                                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(idx, e)}
                                            onPaste={handlePaste}
                                            className="w-12 h-14 text-center text-2xl font-bold rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-500 focus:border-primary outline-none transition-all"
                                            autoFocus={idx === 0}
                                        />
                                    ))}
                                </div>

                                <p className={`text-sm font-bold ${otpTimer > 0 ? 'text-gray-500' : 'text-red-500'}`}>
                                    {otpTimer > 0
                                        ? `صلاحية الكود: ${Math.floor(otpTimer / 60)}:${(otpTimer % 60).toString().padStart(2, '0')}`
                                        : 'انتهت صلاحية الكود!'}
                                </p>

                                {error && <div className="text-red-500 text-sm font-bold px-4 py-2 bg-red-50 rounded-lg">{error}</div>}

                                <div className="flex flex-col gap-3">
                                    <button
                                        onClick={verifyOtp}
                                        disabled={loading || otpArray.some(d => !d)}
                                        className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                                    >
                                        {loading ? 'جاري التحقق...' : 'التحقق من الكود'}
                                    </button>
                                    <button
                                        onClick={() => setOtpStep(1)}
                                        className="w-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 py-3 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all text-sm"
                                    >
                                        تغيير الإيميل أو إعادة الإرسال
                                    </button>
                                </div>
                            </div>
                        )}

                        {otpStep === 3 && (
                            <form onSubmit={handleResetPassword} className="space-y-4">
                                <p className="text-gray-500 dark:text-gray-400 text-sm text-center">
                                    أدخل كلمة المرور الجديدة الخاصة بك
                                </p>
                                <input
                                    type="password"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-ui"
                                    placeholder="كلمة المرور الجديدة"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                />
                                <input
                                    type="password"
                                    required
                                    className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-primary focus:border-primary sm:text-sm font-ui"
                                    placeholder="تأكيد كلمة المرور"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                                {error && <div className="text-red-500 text-sm text-center font-bold px-4 py-2 bg-red-50 rounded-lg">{error}</div>}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-primary hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-primary/20"
                                >
                                    {loading ? 'جاري التغيير...' : 'تحديث كلمة المرور'}
                                </button>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
