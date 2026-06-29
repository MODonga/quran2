import { Metadata } from 'next';
import StatsView from '@/components/stats/StatsView';

export const metadata: Metadata = {
    title: 'الإحصائيات | منصة حفظ القرآن',
    description: 'تحليل دقيق لتقدمك في حفظ القرآن الكريم، ونسب الإتقان، وسلسلة الالتزام اليومي.',
};

export default function StatisticsPage() {
    return <StatsView />;
}
