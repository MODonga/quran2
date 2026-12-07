'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/lib/auth.api';
import { getErrorMessage } from '@/lib/errorHelper';
import { formatCountdown } from '@/lib/quiz';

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

    // One interval runs while the code is valid and stops at zero.
    const isCountingDown = otpTimer > 0;
    useEffect(() => {
        if (!isCountingDown) return;
        const interval = setInterval(() => {
            setOtpTimer((previous) => (previous <= 1 ? 0 : previous - 1));
        }, 1000);
        return () => clearInterval(interval);
    }, [isCountingDown]);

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
            if (res.user) setUser(res.user);
            setProfileMessage({ type: 'success', text: res.message ?? 'تم تحديث البيانات بنجاح' });
        } catch (error) {
            setProfileMessage({ type: 'error', text: getErrorMessage(error, 'فشل التحديث') });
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
        } catch (error) {
            setPasswordError(getErrorMessage(error, 'فشل التغيير'));
        } finally {
            setIsPasswordUpdating(false);
        }
    };

    const startOtpFlow = async () => {
        setIsPasswordUpdating(true);
        setPasswordError('');
        try {
            await authApi.sendResetCode(email);
            setOtpTimer(300); // 5 minutes, counted down by the effect above
            setOtpStep(2);
        } catch (error) {
            setPasswordError(getErrorMessage(error, 'فشل إرسال الكود. تأكد من بريدك الإلكتروني.'));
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
        } catch (error) {
            setPasswordError(getErrorMessage(error, 'كود التحقق غير صحيح أو انتهت صلاحيته'));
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
        } catch (error) {
            setPasswordError(getErrorMessage(error, 'فشل إعادة التعيين'));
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
        setOtpTimer(0);
    };

    const tabClass = (active: boolean) =>
        `flex w-full items-center gap-3 rounded-[12px] border px-4 py-3 text-start font-ui text-[14px] transition-colors ${
            active
                ? 'border-pine bg-pine-tint font-semibold text-ink'
                : 'border-transparent text-ink-2 hover:bg-paper-soft hover:text-ink'
        }`;

    return (
        <div className="space-y-8 pb-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="eyebrow-ar mb-2">ملفي</p>
                    <h1 className="h1">{user?.name}</h1>
                    <p className="body-sm mt-1" dir="ltr">{user?.email}</p>
                </div>
                <button onClick={() => router.back()} className="btn btn-secondary font-ui">
                    رجوع
                </button>
            </div>

            {profileMessage.text && (
                <p
                    role="status"
                    className={`chip h-auto w-full justify-start px-4 py-2 text-[13px] leading-6 ${
                        profileMessage.type === 'success' ? 'chip-sage' : 'chip-tomato'
                    }`}
                >
                    {profileMessage.text}
                </p>
            )}

            <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
                <nav className="card h-fit p-2" aria-label="أقسام الملف">
                    <button
                        onClick={() => { setShowPasswordSection(false); setProfileMessage({ type: '', text: '' }); }}
                        className={tabClass(!showPasswordSection)}
                        aria-current={!showPasswordSection ? 'page' : undefined}
                    >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        البيانات الشخصية
                    </button>
                    <button
                        onClick={() => { setShowPasswordSection(true); setProfileMessage({ type: '', text: '' }); }}
                        className={tabClass(showPasswordSection)}
                        aria-current={showPasswordSection ? 'page' : undefined}
                    >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        الأمان وكلمة المرور
                    </button>
                </nav>

                <div className="card">
                    {!showPasswordSection ? (
                        <form onSubmit={handleUpdateProfile} className="space-y-5">
                            <h2 className="h2 mb-1">البيانات الشخصية</h2>
                            <p className="body-sm mb-6 text-ink-2">الاسم والبريد المستخدمان في حسابك.</p>
                            <div>
                                <label htmlFor="profile-name" className="field-label">الاسم بالكامل</label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="input"
                                />
                            </div>
                            <div>
                                <label htmlFor="profile-email" className="field-label">البريد الإلكتروني</label>
                                <input
                                    id="profile-email"
                                    type="email"
                                    dir="ltr"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="input text-start"
                                />
                            </div>
                            <button type="submit" disabled={isUpdating} className="btn btn-primary font-ui">
                                {isUpdating ? 'جاري الحفظ…' : 'حفظ التغييرات'}
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <div>
                                <h2 className="h2 mb-1">الأمان وكلمة المرور</h2>
                                <p className="body-sm text-ink-2">غيّر كلمة المرور بكلمة المرور الحالية أو بكود على بريدك.</p>
                            </div>

                            {!isForgotMode ? (
                                <form onSubmit={handleChangePassword} className="space-y-5">
                                    <div>
                                        <label htmlFor="current-password" className="field-label">كلمة المرور الحالية</label>
                                        <input
                                            id="current-password"
                                            type="password"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            className="input"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="profile-new-password" className="field-label">كلمة المرور الجديدة</label>
                                        <input
                                            id="profile-new-password"
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="input"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="profile-confirm-password" className="field-label">تأكيد كلمة المرور</label>
                                        <input
                                            id="profile-confirm-password"
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="input"
                                            required
                                        />
                                    </div>

                                    {passwordError && <p className="helper-error">{passwordError}</p>}

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                        <button type="submit" disabled={isPasswordUpdating} className="btn btn-primary font-ui">
                                            {isPasswordUpdating ? 'جاري التغيير…' : 'تحديث كلمة المرور'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { setIsForgotMode(true); resetPasswordFields(); }}
                                            className="btn btn-ghost font-ui"
                                        >
                                            نسيت كلمة المرور؟
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="space-y-6">
                                    {otpStep === 1 && (
                                        <div className="rounded-[12px] border border-hairline bg-paper-soft p-6 text-center">
                                            <p className="body-sm mb-6 text-ink-2">سنرسل كود تحقق إلى بريدك المسجل.</p>
                                            <button
                                                onClick={startOtpFlow}
                                                disabled={isPasswordUpdating}
                                                className="btn btn-primary font-ui"
                                            >
                                                {isPasswordUpdating ? 'جاري الإرسال…' : 'إرسال الكود'}
                                            </button>
                                        </div>
                                    )}

                                    {otpStep === 2 && (
                                        <div className="space-y-5">
                                            <p className="body-sm text-ink-2">أدخل الكود المكوّن من 6 أرقام:</p>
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
                                                        className="input h-14 w-11 px-0 text-center font-mono text-[20px] tnum"
                                                        autoFocus={idx === 0}
                                                    />
                                                ))}
                                            </div>
                                            <p className={`font-ui text-sm ${otpTimer > 0 ? 'text-ink-2' : 'text-tomato'}`}>
                                                {otpTimer > 0 ? `صلاحية الكود: ${formatCountdown(otpTimer)}` : 'انتهت صلاحية الكود'}
                                            </p>
                                            {passwordError && <p className="helper-error">{passwordError}</p>}
                                            <div className="space-y-3">
                                                <button
                                                    onClick={verifyOtp}
                                                    disabled={isPasswordUpdating || otpArray.some(d => !d)}
                                                    className="btn btn-primary w-full font-ui"
                                                >
                                                    {isPasswordUpdating ? 'جاري التحقق…' : 'التحقق من الكود'}
                                                </button>
                                                <button
                                                    onClick={() => { resetPasswordFields(); setOtpStep(1); }}
                                                    className="btn btn-secondary w-full font-ui"
                                                >
                                                    تغيير البريد أو إعادة الإرسال
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {otpStep === 3 && (
                                        <form onSubmit={(e) => { e.preventDefault(); resetWithOtp(); }} className="space-y-5">
                                            <p className="chip chip-sage h-auto px-3 py-1.5 text-[12px]">
                                                تم التحقق، أدخل كلمة المرور الجديدة
                                            </p>
                                            <div>
                                                <label htmlFor="otp-new-password" className="field-label">كلمة المرور الجديدة</label>
                                                <input
                                                    id="otp-new-password"
                                                    type="password"
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    className="input"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label htmlFor="otp-confirm-password" className="field-label">تأكيد كلمة المرور</label>
                                                <input
                                                    id="otp-confirm-password"
                                                    type="password"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    className="input"
                                                    required
                                                />
                                            </div>
                                            {passwordError && <p className="helper-error">{passwordError}</p>}
                                            <button type="submit" disabled={isPasswordUpdating} className="btn btn-primary w-full font-ui">
                                                تأكيد الكلمة الجديدة
                                            </button>
                                        </form>
                                    )}
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => { setIsForgotMode(false); resetPasswordFields(); setShowPasswordSection(false); }}
                                className="btn btn-ghost font-ui"
                            >
                                إلغاء والعودة
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
