import { Metadata } from 'next';
import SessionView from '@/components/session/SessionView';

export const metadata: Metadata = {
    title: 'جلسة الحفظ | منصة حفظ القرآن',
    description: 'احفظ آيات جديدة وثبّتها في ذاكرتك من خلال نظامنا التفاعلي الذكي.',
};

export default function SessionPage() {
    return <SessionView />;
}
