interface StartQuizButtonProps {
    onClick: () => void;
    loading?: boolean;
}

const ArrowIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
    </svg>
);

export default function StartQuizButton({ onClick, loading = false }: StartQuizButtonProps) {
    return (
        <div className="flex justify-center">
            <span className="btn-knob-wrap">
                <button onClick={onClick} disabled={loading} className="btn btn-primary font-ui">
                    {loading ? 'جاري التحميل…' : 'ابدأ الاختبار'}
                    <span className="btn-knob" aria-hidden>
                        <ArrowIcon />
                    </span>
                </button>
            </span>
        </div>
    );
}
