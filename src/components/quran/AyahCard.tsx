import { Card } from "@/components/ui/Card";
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
        <Card
            className={cn(
                "relative transition-all duration-300",
                highlighted && "border-primary/30 ring-2 ring-primary/10 shadow-lg",
                className
            )}
        >
            <div className="space-y-6">
                {/* Header: Surah & Ayah Info */}
                <div className="flex items-center justify-between border-b border-muted/10 pb-4">
                    <Badge variant="default">{surahName}</Badge>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-muted font-bold font-ui">آية {ayahNumber}</span>
                    </div>
                </div>

                {/* Quran Text */}
                <p
                    className={cn(
                        "text-center font-quran text-primary leading-loose",
                        {
                            "text-3xl": textSize === "lg",
                            "text-4xl": textSize === "xl",
                            "text-5xl": textSize === "2xl",
                        }
                    )}
                    dir="rtl"
                >
                    {text}
                </p>
            </div>
        </Card>
    );
}
