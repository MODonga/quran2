'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/lib/auth.api';
import { useRouter } from 'next/navigation';

export default function ProfileView() {
    const { user, setUser } = useAuthStore();
    const router = useRouter();

    // Profile State
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [isUpdating, setIsUpdating] = useState(false);
    const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

    // Password State
    const [showPasswordSection, setShowPasswordSection] = useState(false);
    const [isForgotMode, setIsForgotMode] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [otpArray, setOtpArray] = useState(['', '', '', '', '', '']);
    const [otpStep, setOtpStep] = useState(1); // 1: Send Code, 2: Verify Code, 3: Reset Pass
    const [isPasswordUpdating, setIsPasswordUpdating] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [otpTimer, setOtpTimer] = useState(0);

    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;

        // Find the first empty index if typing in any box
        const firstEmptyIndex = otpArray.findIndex(digit => !digit);
        // If the box they are typing in is ahead of an empty box, move the char to the first empty box
        const targetIndex = (firstEmptyIndex !== -1 && firstEmptyIndex < index) ? firstEmptyIndex : index;

        const newArray = [...otpArray];
        newArray[targetIndex] = value.slice(-1);
        setOtpArray(newArray);

        // Move focus to next input
        if (value && targetIndex < 5) {
            document.getElementById(`otp-${targetIndex + 1}`)?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6).replace(/\D/g, '');
        if (!pastedData) return;

        const newArray = [...otpArray];
        pastedData.split('').forEach((char, idx) => {
            if (idx < 6) newArray[idx] = char;
        });
        setOtpArray(newArray);

        // Focus the last filled input or the first empty one
        const focusIndex = Math.min(pastedData.length, 5);
        document.getElementById(`otp-${focusIndex}`)?.focus();
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otpArray[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            prevInput?.focus();
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdating(true);
        setProfileMessage({ type: '', text: '' });
        try {
            const res = await authApi.updateProfile({ name, email });
            setUser(res.user);
            setProfileMessage({ type: 'success', text: res.message });
        } catch (err: any) {
            setProfileMessage({ type: 'error', text: err.response?.data?.message || 'فشل التحديث' });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setPasswordError('كلمات المرور غير متطابقة');
            return;
        }
        setIsPasswordUpdating(true);
        setPasswordError('');
        try {
            await authApi.changePassword({
                current_password: currentPassword,
                new_password: newPassword,
                new_password_confirmation: confirmPassword
            });
            setProfileMessage({ type: 'success', text: 'تم تغيير كلمة المرور بنجاح' });
            setShowPasswordSection(false);
            resetPasswordFields();
        } catch (err: any) {
            setPasswordError(err.response?.data?.message || 'فشل التغيير');
        } finally {
            setIsPasswordUpdating(false);
        }
    };

    const startOtpFlow = async () => {
        setIsPasswordUpdating(true);
        setPasswordError('');
        try {
            console.log('Sending reset code to:', email);
            await authApi.sendResetCode(email);
            setOtpTimer(300); // 5 minutes
            setOtpStep(2); // Move to Step 2: Verify Code

            const interval = setInterval(() => {
                setOtpTimer((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } catch (err: any) {
            console.error('Failed to send reset code:', err);
            setPasswordError(err.response?.data?.message || 'فشل إرسال الكود. تأكد من بريدك الإلكتروني.');
        } finally {
            setIsPasswordUpdating(false);
        }
    };

    const verifyOtp = async () => {
        setIsPasswordUpdating(true);
        setPasswordError('');
        const fullCode = otpArray.join('');
        try {
            await authApi.verifyResetCode(email, fullCode);
            setOtpStep(3); // Move to Step 3: New Password
        } catch (err: any) {
            setPasswordError(err.response?.data?.message || 'كود التحقق غير صحيح أو انتهت صلاحيته');
        } finally {
            setIsPasswordUpdating(false);
        }
    };

    const resetWithOtp = async () => {
        if (newPassword !== confirmPassword) {
            setPasswordError('كلمات المرور غير متطابقة');
            return;
        }
        setIsPasswordUpdating(true);
        setPasswordError('');
        const fullCode = otpArray.join('');
        try {
            await authApi.resetPassword({
                email,
                code: fullCode,
                password: newPassword,
                password_confirmation: confirmPassword
            });
            setProfileMessage({ type: 'success', text: 'تم تحديث كلمة المرور بنجاح' });
            setIsForgotMode(false);
            setShowPasswordSection(false);
            resetPasswordFields();
        } catch (err: any) {
            setPasswordError(err.response?.data?.message || 'فشل إعادة التعيين');
        } finally {
            setIsPasswordUpdating(false);
        }
    };

    const resetPasswordFields = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setOtpArray(['', '', '', '', '', '']);
        setOtpStep(1);
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12 font-ui" dir="rtl">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700 transition-all">
                {/* Header Decoration */}
                <div className="h-32 bg-gradient-to-r from-primary to-emerald-400 relative">
                    <button
                        onClick={() => router.back()}
                        className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 p-2 rounded-full text-white backdrop-blur-md transition-all"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                    <div className="absolute -bottom-16 right-10">
                        <div className="w-32 h-32 rounded-3xl bg-white dark:bg-gray-800 p-2 shadow-xl ring-4 ring-primary/10">
                            <div className="w-full h-full rounded-2xl bg-primary/10 flex items-center justify-center text-4xl font-bold text-primary">
                                {user?.name?.charAt(0)}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-20 px-10 pb-10">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">{user?.email}</p>
                        </div>
                        {profileMessage.text && (
                            <div className={`px-4 py-2 rounded-xl text-sm animate-in fade-in slide-in-from-top-2 duration-300 ${profileMessage.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                                }`}>
                                {profileMessage.text}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                        {/* Sidebar */}
                        <div className="space-y-3">
                            <button
                                onClick={() => { setShowPasswordSection(false); setProfileMessage({ type: '', text: '' }); }}
                                className={`w-full text-right p-4 rounded-2xl flex items-center gap-3 transition-all duration-300 group ${!showPasswordSection
                                    ? 'bg-primary text-white shadow-lg shadow-primary/20 font-bold'
                                    : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-400'}`}
                            >
                                <svg className={`w-5 h-5 transition-colors ${!showPasswordSection ? 'text-white' : 'text-primary'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span>البيانات الشخصية</span>
                            </button>
                            <button
                                onClick={() => { setShowPasswordSection(true); setProfileMessage({ type: '', text: '' }); }}
                                className={`w-full text-right p-4 rounded-2xl flex items-center gap-3 transition-all duration-300 group ${showPasswordSection
                                    ? 'bg-primary text-white shadow-lg shadow-primary/20 font-bold'
                                    : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-400'}`}
                            >
                                <svg className={`w-5 h-5 transition-colors ${showPasswordSection ? 'text-white' : 'text-primary'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                <span>الأمان وكلمة المرور</span>
                            </button>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-2">
                            {!showPasswordSection ? (
                                <form onSubmit={handleUpdateProfile} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">الاسم بالكامل</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">البريد الإلكتروني</label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isUpdating}
                                        className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        {isUpdating ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                                    </button>
                                </form>
                            ) : (
                                <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                        تغيير كلمة المرور
                                    </h3>

                                    {!isForgotMode ? (
                                        <form onSubmit={handleChangePassword} className="space-y-5">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">كلمة المرور الحالية</label>
                                                <input
                                                    type="password"
                                                    value={currentPassword}
                                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">كلمة المرور الجديدة</label>
                                                <input
                                                    type="password"
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">تأكيد كلمة المرور</label>
                                                <input
                                                    type="password"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20"
                                                    required
                                                />
                                            </div>

                                            {passwordError && (
                                                <p className="text-red-500 text-sm font-bold">{passwordError}</p>
                                            )}

                                            <div className="flex justify-between items-center pt-2">
                                                <button
                                                    type="submit"
                                                    disabled={isPasswordUpdating}
                                                    className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all active:scale-95"
                                                >
                                                    {isPasswordUpdating ? 'جاري التغيير...' : 'تحديث الأمان'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => { setIsForgotMode(true); resetPasswordFields(); }}
                                                    className="text-primary hover:underline text-sm font-bold"
                                                >
                                                    نسيت كلمة المرور؟
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <div className="space-y-6">
                                            {/* Forgot Password Steps */}
                                            {otpStep === 1 && (
                                                <div className="text-center p-6 bg-primary/5 rounded-2xl border border-primary/10">
                                                    <p className="mb-6 text-gray-600 dark:text-gray-400">سنرسل كود تحقق إلى بريدك الإلكتروني المسجل.</p>
                                                    <button
                                                        onClick={startOtpFlow}
                                                        disabled={isPasswordUpdating}
                                                        className="bg-primary text-white px-10 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all"
                                                    >
                                                        {isPasswordUpdating ? 'جاري الإرسال...' : 'إرسال الكود'}
                                                    </button>
                                                </div>
                                            )}

                                            {otpStep === 2 && (
                                                <div className="space-y-6 transition-all animate-in fade-in zoom-in-95 duration-300">
                                                    <div className="text-center">
                                                        <p className="text-gray-600 dark:text-gray-400 mb-6">أدخل الكود المكون من 6 أرقام:</p>

                                                        <div className="flex justify-center gap-2 mb-4" dir="ltr">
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
                                                                    className="w-12 h-14 text-center text-2xl font-bold rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-500 focus:border-primary outline-none transition-all shadow-sm"
                                                                    autoFocus={idx === 0}
                                                                />
                                                            ))}
                                                        </div>

                                                        <p className={`mt-3 text-sm font-bold ${otpTimer > 0 ? 'text-gray-500' : 'text-red-500'}`}>
                                                            {otpTimer > 0
                                                                ? `صلاحية الكود: ${Math.floor(otpTimer / 60)}:${(otpTimer % 60).toString().padStart(2, '0')}`
                                                                : 'انتهت صلاحية الكود!'}
                                                        </p>
                                                    </div>
                                                    {passwordError && (
                                                        <p className="text-red-500 text-sm text-center font-bold px-4 py-2 bg-red-50 rounded-lg">{passwordError}</p>
                                                    )}
                                                    <div className="flex flex-col gap-3">
                                                        <button
                                                            onClick={verifyOtp}
                                                            disabled={isPasswordUpdating || otpArray.some(d => !d)}
                                                            className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-primary/20"
                                                        >
                                                            {isPasswordUpdating ? 'جاري التحقق...' : 'التحقق من الكود'}
                                                        </button>
                                                        <button
                                                            onClick={() => { resetPasswordFields(); setOtpStep(1); }}
                                                            className="w-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 py-3 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all text-sm"
                                                        >
                                                            تغيير الإيميل أو إعادة الإرسال
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {otpStep === 3 && (
                                                <form onSubmit={(e) => { e.preventDefault(); resetWithOtp(); }} className="space-y-5">
                                                    <p className="text-sm text-green-600 font-bold mb-4 flex items-center gap-2">
                                                        <span className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">✓</span>
                                                        تم التحقق بنجاح، أدخل كلمة المرور الجديدة:
                                                    </p>
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">كلمة المرور الجديدة</label>
                                                        <input
                                                            type="password"
                                                            value={newPassword}
                                                            onChange={(e) => setNewPassword(e.target.value)}
                                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:ring-2 focus:ring-primary/20"
                                                            required
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">تأكيد كلمة المرور</label>
                                                        <input
                                                            type="password"
                                                            value={confirmPassword}
                                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:ring-2 focus:ring-primary/20"
                                                            required
                                                        />
                                                    </div>
                                                    {passwordError && (
                                                        <p className="text-red-500 text-sm font-bold">{passwordError}</p>
                                                    )}
                                                    <button
                                                        type="submit"
                                                        disabled={isPasswordUpdating}
                                                        className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-primary/20"
                                                    >
                                                        تأكيد الكلمة الجديدة
                                                    </button>
                                                </form>
                                            )}
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => { setIsForgotMode(false); resetPasswordFields(); setShowPasswordSection(false); }}
                                        className="text-gray-400 hover:text-gray-600 text-sm"
                                    >
                                        إلغاء والعودة
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
