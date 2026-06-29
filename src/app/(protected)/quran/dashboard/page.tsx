import { Metadata } from 'next';
import DashboardView from '@/components/dashboard/DashboardView';

export const metadata: Metadata = {
    title: 'لوحة التحكم | منصة حفظ القرآن',
    description: 'تابع تقدمك في حفظ القرآن الكريم، راجع آياتك، وابدأ جلسات حفظ جديدة.',
};

export default function DashboardPage() {
    return <DashboardView />;
}
