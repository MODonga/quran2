interface StartQuizButtonProps {
    onClick: () => void;
    loading?: boolean;
}

export default function StartQuizButton({ onClick, loading = false }: StartQuizButtonProps) {
    return (
        <div className="flex justify-center mt-8">
            <button
                onClick={onClick}
                disabled={loading}
                className={`
          relative overflow-hidden group px-10 py-4 rounded-full font-bold font-ui text-lg
          transition-all duration-300 transform hover:scale-105
          ${loading
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-primary to-emerald-600 text-white shadow-lg shadow-primary/30 hover:shadow-primary/50'
                    }
        `}
            >
                <span className="relative z-10 flex items-center gap-2">
                    {loading ? 'جاري التحميل...' : 'ابدأ الاختبار'}
                    {!loading && (
                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    )}
                </span>
            </button>
        </div>
    );
}
