import { Metadata } from 'next';
import RegisterView from '@/components/auth/RegisterView';

export const metadata: Metadata = {
    title: 'أنشئ حسابك | منصة حفظ القرآن',
    description: 'انضم إلينا وابدأ بتنظيم وردك اليومي وحفظ كتاب الله بطريقة علمية حديثة.',
};

export default function RegisterPage() {
    return <RegisterView />;
}
