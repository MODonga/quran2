'use client';

import { FailedAyah } from '@/lib/dashboard.api';

interface FailedAyahsListProps {
    ayahs: FailedAyah[];
}

export default function FailedAyahsList({ ayahs = [] }: FailedAyahsListProps) {
    if (!ayahs || ayahs.length === 0) {
        return (
            <div className="bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl p-8 text-center border border-emerald-100 dark:border-emerald-800/30">
                <div className="text-2xl mb-2">✨</div>
                <p className="font-ui text-emerald-800 dark:text-emerald-400">لا يوجد آيات متعثرة حالياً. حفظك متقن!</p>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
            <div className="px-6 py-4 bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
                <h3 className="font-ui font-bold text-gray-800 dark:text-white">آيات تحتاج لمراجعة مكثفة</h3>
            </div>
            <div className="divide-y divide-gray-50 dark:divide-gray-700">
                {ayahs.map((ayah, index) => (
                    <div key={index} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 flex items-center justify-center font-ui text-sm font-bold border border-red-100 dark:border-red-800/30">
                                {index + 1}
                            </div>
                            <div>
                                <div className="font-ui font-bold text-gray-900 dark:text-white text-sm sm:text-base">سورة {ayah.surah}</div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 font-ui">آية رقم {ayah.ayah_number}</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-red-500 dark:text-red-400 font-bold font-ui text-lg">{ayah.fails}</div>
                            <div className="text-[10px] text-gray-400 dark:text-gray-500 font-ui uppercase tracking-tighter">مرات التعثر</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
