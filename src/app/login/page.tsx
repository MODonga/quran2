import { Metadata } from 'next';
import LoginView from '@/components/auth/LoginView';

export const metadata: Metadata = {
    title: 'تسجيل الدخول | منصة حفظ القرآن',
    description: 'سجل دخولك لمتابعة رحلة حفظ القرآن الكريم وتثبيت الآيات.',
};

export default function LoginPage() {
    return <LoginView />;
}
