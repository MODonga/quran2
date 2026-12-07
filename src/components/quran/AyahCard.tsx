import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface AyahCardProps {
    text: string;
    surahName: string;
    ayahNumber: number;
    highlighted?: boolean;
    className?: string;
    textSize?: "lg" | "xl" | "2xl";
}

export function AyahCard({
    text,
    surahName,
    ayahNumber,
    highlighted = false,
    className,
    textSize = "xl",
}: AyahCardProps) {
    return (
        <article
            className={cn(
                "card relative flex flex-col",
                highlighted && "border-pine/40 bg-pine-tint/40",
                className
            )}
        >
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-hairline pb-3">
                <Badge variant="default">{surahName}</Badge>
                <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3 tnum">AYAH {ayahNumber}</span>
            </div>

            <div className="flex flex-1 items-center justify-center rounded-[12px] border border-hairline bg-paper-soft px-3 py-8">
                <p
                    className={cn("quran-text text-center", {
                        "text-[22px] leading-[2]": textSize === "lg",
                        "text-[26px] leading-[2]": textSize === "xl",
                        "text-[30px] leading-[1.9]": textSize === "2xl",
                    })}
                    dir="rtl"
                >
                    {text}
                </p>
            </div>
        </article>
    );
}
