interface LastAyahCardProps {
    surah: string;
    ayahText: string;
    ayahNumber: number;
}

export default function LastAyahCard({ surah, ayahText, ayahNumber }: LastAyahCardProps) {
    return (
        <div className="rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 relative overflow-hidden transition-colors">
            {/* Decorative Background Pattern */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary/50"></div>

            <div className="flex justify-between items-center mb-6">
                <h3 className="text-gray-900 dark:text-white font-bold font-ui text-lg flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-secondary rounded-full inline-block"></span>
                    آخر آية محفوظة
                </h3>
                {surah && (
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300 font-ui bg-gray-50 dark:bg-gray-700/50 px-3 py-1.5 rounded-lg border border-gray-100 dark:border-gray-600">
                        سورة {surah}
                    </span>
                )}
            </div>

            <div className="text-center py-8">
                <p dir="rtl" className="font-quran text-2xl md:text-3xl text-gray-800 dark:text-gray-100 leading-[2]">
                    {ayahText}
                </p>
                <div className="mt-6 flex justify-center">
                    <span className="text-xs font-bold text-secondary font-ui border border-secondary/30 px-3 py-1 rounded-full bg-secondary/5">
                        الآية {ayahNumber}
                    </span>
                </div>
            </div>
        </div>
    );
}
