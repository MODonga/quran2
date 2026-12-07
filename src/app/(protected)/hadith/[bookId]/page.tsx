'use client';

import { useEffect, useState, use } from 'react';
import { hadithApi, Hadith, HadithBook, HadithChapter } from '@/lib/hadith.api';
import { getErrorMessage } from '@/lib/errorHelper';
import { paginationWindow } from '@/lib/quiz';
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
        } catch (error) {
            showToast(getErrorMessage(error, 'حدث خطأ، يرجى المحاولة مرة أخرى'), 'error');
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

    if (!book && !loading) {
        return (
            <div className="card text-center">
                <h1 className="h2 mb-3">الكتاب غير موجود</h1>
                <Link href="/hadith/dashboard" className="btn btn-secondary mt-4 no-underline">
                    العودة للوحة الأحاديث
                </Link>
            </div>
        );
    }

    return (
        <div className="grid gap-6 md:grid-cols-[260px_minmax(0,1fr)]">
            {/* Toasts */}
            <div className="pointer-events-none fixed bottom-6 start-6 z-50 space-y-2">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        role="status"
                        className={`pointer-events-auto flex items-center gap-2 rounded-[12px] border px-4 py-2.5 font-ui text-[13px] ${
                            toast.type === 'success'
                                ? 'border-[rgba(161,181,139,0.6)] bg-surface text-sage-ink'
                                : 'border-[rgba(214,47,46,0.5)] bg-surface text-tomato'
                        }`}
                    >
                        {toast.message}
                    </div>
                ))}
            </div>

            <aside className="h-fit md:sticky md:top-20">
                <div className="card p-3">
                    <Link href="/hadith/dashboard" className="btn btn-ghost mb-2 w-full justify-start no-underline">
                        العودة للوحة الأحاديث
                    </Link>
                    <p className="col-head px-2 pt-2">الأبواب</p>
                    <div className="space-y-1">
                        <button
                            onClick={() => { setSelectedChapter(undefined); setPage(1); }}
                            aria-current={!selectedChapter ? 'true' : undefined}
                            className={`w-full rounded-[12px] px-3 py-2.5 text-start font-ui text-[14px] transition-colors ${
                                !selectedChapter ? 'bg-pine-tint font-semibold text-ink' : 'text-ink-2 hover:bg-paper-soft hover:text-ink'
                            }`}
                        >
                            الكل
                        </button>
                        {chapters.map((chapter) => (
                            <button
                                key={chapter.id}
                                onClick={() => { setSelectedChapter(chapter.id); setPage(1); }}
                                aria-current={selectedChapter === chapter.id ? 'true' : undefined}
                                className={`w-full rounded-[12px] px-3 py-2.5 text-start font-ui text-[14px] transition-colors ${
                                    selectedChapter === chapter.id ? 'bg-pine-tint font-semibold text-ink' : 'text-ink-2 hover:bg-paper-soft hover:text-ink'
                                }`}
                            >
                                {chapter.name}
                            </button>
                        ))}
                    </div>
                </div>
            </aside>

            <main className="space-y-6">
                <header>
                    <p className="eyebrow-ar mb-2">الكتاب</p>
                    <h1 className="h1">{book?.name}</h1>
                    <p className="body-sm mt-1">{book?.author}</p>
                </header>

                <div className="space-y-4">
                    {loading ? (
                        <div className="space-y-4">
                            <div className="skeleton h-40 w-full rounded-[24px]" />
                            <div className="skeleton h-40 w-full rounded-[24px]" />
                        </div>
                    ) : hadiths.length === 0 ? (
                        <div className="card text-center">
                            <h2 className="h2 mb-2">لا أحاديث في هذا الباب</h2>
                            <p className="body-sm text-ink-2">اختر بابًا آخر من القائمة.</p>
                        </div>
                    ) : (
                        hadiths.map((hadith) => (
                            <article key={hadith.id} className="card">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                                    <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3">
                                        HADITH <span className="tnum">{hadith.number_in_book}</span>
                                    </span>
                                    <span className={`chip ${hadith.grade?.includes('صحيح') ? 'chip-sage' : 'chip-gold'}`}>
                                        {hadith.grade}
                                    </span>
                                </div>

                                <p className="quran-text text-[20px] leading-[2] md:text-[24px]">{hadith.text}</p>

                                <div className="mt-5 flex flex-col gap-3 border-t border-hairline pt-4 sm:flex-row">
                                    <button
                                        onClick={() => router.push(`/hadith/quiz/${hadith.id}`)}
                                        className="btn btn-primary flex-1 font-ui"
                                    >
                                        اختبر حفظك
                                    </button>
                                    <button
                                        onClick={() => handleAddReview(hadith.id)}
                                        disabled={addingReview === hadith.id}
                                        className="btn btn-secondary flex-1 font-ui"
                                    >
                                        {addingReview === hadith.id ? 'جاري الإضافة…' : 'أضف للمراجعة'}
                                    </button>
                                </div>
                            </article>
                        ))
                    )}
                </div>

                {!loading && totalPages > 1 && (
                    <div className="flex justify-center gap-2 pt-4">
                        {paginationWindow(page, totalPages).map((pageNum) => (
                            <button
                                key={pageNum}
                                onClick={() => setPage(pageNum)}
                                aria-current={page === pageNum ? 'page' : undefined}
                                className={`h-10 w-10 rounded-full font-mono text-[13px] tnum transition-colors ${
                                    page === pageNum
                                        ? 'bg-pine text-[#FFFEF8]'
                                        : 'border border-hairline-strong text-ink-2 hover:border-pine hover:text-ink'
                                }`}
                            >
                                {pageNum}
                            </button>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
