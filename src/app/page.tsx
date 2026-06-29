import { Metadata } from 'next';
import Link from 'next/link';
import HomeActions from '@/components/home/HomeActions';

export const metadata: Metadata = {
  title: 'منصة حفظ القرآن | الصفحة الرئيسية',
  description: 'ابدأ رحلتك في حفظ وفهم كتاب الله عز وجل مع تقنيات التعليم الحديثة.',
};

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-foreground p-8 md:p-24 space-y-12 text-center transition-colors">
      {/* UI Title with Amiri font */}
      <h1 className="text-ui-title text-primary md:text-5xl">
        منصة حفظ القرآن الكريم
      </h1>

      <div className="max-w-3xl bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-6 transition-colors">
        {/* Subtitle with Amiri font */}
        <p className="font-ui text-xl text-gray-500 dark:text-gray-400">
          ابدأ رحلتك في حفظ كتاب الله مع التكرار المتباعد
        </p>

        <hr className="border-gray-100 dark:border-gray-700" />

        {/* Ayah with Scheherazade New font */}
        <div className="space-y-4">
          <p className="text-quran text-primary">
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </p>
          <p className="text-quran leading-loose">
            وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ
          </p>
          <p className="font-ui text-sm text-gray-400 dark:text-gray-500">سورة القمر - آية 17</p>
        </div>
      </div>

      <HomeActions />
    </main>
  );
}
