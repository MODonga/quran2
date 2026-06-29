'use client';

import { useEffect, useState, use } from 'react';
import { hadithApi, Hadith, HadithBook, HadithChapter } from '@/lib/hadith.api';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Toast {
    id: number;
    message: string;
    type: 'success' | 'error';
}

export default function HadithBookPage({ params }: { params: Promise<{ bookId: string }> }) {
    const { bookId } = use(params);
    const router = useRouter();

    const [book, setBook] = useState<HadithBook | null>(null);
    const [chapters, setChapters] = useState<HadithChapter[]>([]);
    const [hadiths, setHadiths] = useState<Hadith[]>([]);
    const [selectedChapter, setSelectedChapter] = useState<number | undefined>(undefined);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [addingReview, setAddingReview] = useState<number | null>(null);
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = (message: string, type: 'success' | 'error') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
    };

    const handleAddReview = async (hadithId: number) => {
        setAddingReview(hadithId);
        try {
            await hadithApi.confirmMemorization(hadithId, true);
            showToast('تمت إضافة الحديث لجدول المراجعة بنجاح ✓', 'success');
        } catch (e: any) {
            showToast(e?.response?.data?.message || 'حدث خطأ، يرجى المحاولة مرة أخرى', 'error');
        } finally {
            setAddingReview(null);
        }
    };

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const bookData = await hadithApi.getBooks();
                const currentBook = bookData.find(b => b.id === parseInt(bookId));
                if (currentBook) {
                    setBook(currentBook);
                    const chaptersData = await hadithApi.getChapters(currentBook.id);
                    setChapters(chaptersData);
                }
            } catch (error) {
                console.error('Error fetching book data:', error);
            }
        };

        fetchInitialData();
    }, [bookId]);

    useEffect(() => {
        const fetchHadiths = async () => {
            setLoading(true);
            try {
                const results = await hadithApi.getHadiths(parseInt(bookId), selectedChapter, page);
                setHadiths(results.data);
                setTotalPages(results.last_page);
            } catch (error) {
                console.error('Error fetching hadiths:', error);
            } finally {
                setLoading(false);
            }
        };

        if (bookId) {
            fetchHadiths();
        }
    }, [bookId, selectedChapter, page]);

    if (!book && !loading) return <div className="text-center p-12">الكتاب غير موجود</div>;


    return (
        <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors" dir="rtl">
            {/* Toast Notifications */}
            <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`px-5 py-3 rounded-xl shadow-lg text-sm font-ui text-white flex items-center gap-2 animate-in slide-in-from-right-2 duration-300 pointer-events-auto ${
                            toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
                        }`}
                    >
                        <span>{toast.type === 'success' ? '✓' : '✕'}</span>
                        {toast.message}
                    </div>
                ))}
            </div>
            {/* Chapters Sidebar */}
            <aside className="w-full md:w-80 bg-white dark:bg-gray-800 border-l border-gray-100 dark:border-gray-700 p-6 overflow-y-auto max-h-screen sticky top-0">
                <Link href="/hadith" className="text-primary font-bold mb-8 block hover:underline">
                    ← العودة للمكتبة
                </Link>

                <h2 className="text-xl font-ui font-bold text-foreground mb-6">الأبواب</h2>

                <div className="space-y-2">
                    <button
                        onClick={() => { setSelectedChapter(undefined); setPage(1); }}
                        className={`w-full text-right px-4 py-3 rounded-xl transition-all ${!selectedChapter ? 'bg-primary text-white shadow-md' : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400'}`}
                    >
                        الكل
                    </button>
                    {chapters.map((chapter) => (
                        <button
                            key={chapter.id}
                            onClick={() => { setSelectedChapter(chapter.id); setPage(1); }}
                            className={`w-full text-right px-4 py-3 rounded-xl transition-all ${selectedChapter === chapter.id ? 'bg-primary text-white shadow-md' : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400'}`}
                        >
                            {chapter.name}
                        </button>
                    ))}
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 p-6 md:p-12 space-y-12">
                <header className="space-y-4">
                    <h1 className="text-3xl text-primary md:text-4xl">{book?.name}</h1>
                    <p className="text-gray-400 dark:text-gray-500">{book?.author}</p>
                </header>

                <div className="space-y-8">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                        </div>
                    ) : (
                        hadiths.map((hadith) => (
                            <article
                                key={hadith.id}
                                className="bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-6 group hover:shadow-md transition-all"
                            >
                                <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-700 pb-4">
                                    <span className="text-primary font-bold">حديث رقم {hadith.number_in_book}</span>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${hadith.grade?.includes('صحيح') ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                                        {hadith.grade}
                                    </span>
                                </div>

                                <p className="text-quran leading-loose text-foreground">
                                    {hadith.text}
                                </p>

                                <div className="flex gap-4 pt-4 border-t border-gray-50 dark:border-gray-700">
                                    <button
                                        onClick={() => router.push(`/hadith/quiz/${hadith.id}`)}
                                        className="bg-primary text-white px-6 py-2 rounded-xl font-ui text-sm hover:bg-emerald-700 transition-all flex-1 flex items-center justify-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                                        اختبر حفظك
                                    </button>
                                    <button
                                        onClick={() => handleAddReview(hadith.id)}
                                        disabled={addingReview === hadith.id}
                                        className="bg-white dark:bg-gray-800 text-primary border border-primary/20 px-6 py-2 rounded-xl font-ui text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-all flex-1 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {addingReview === hadith.id ? (
                                            <svg className="animate-spin h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                                        ) : (
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                        )}
                                        أضف للمراجعة
                                    </button>
                                </div>
                            </article>
                        ))
                    )}
                </div>

                {/* Pagination */}
                {!loading && totalPages > 1 && (
                    <div className="flex justify-center gap-2 pt-12">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            let pageNum = page;
                            if (page <= 3) pageNum = i + 1;
                            else if (page >= totalPages - 2) pageNum = totalPages - 4 + i;
                            else pageNum = page - 2 + i;

                            if (pageNum < 1 || pageNum > totalPages) return null;

                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setPage(pageNum)}
                                    className={`w-10 h-10 rounded-full font-bold transition-all ${page === pageNum ? 'bg-primary text-white scale-110' : 'bg-white dark:bg-gray-800 text-gray-500 border border-gray-100 dark:border-gray-700 hover:border-primary'}`}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
