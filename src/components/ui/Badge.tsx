import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: "primary" | "success" | "warning" | "error" | "default" | "gold";
}

/** 24px pill chips: neutral, pine (current state), gold (editorial), sage, tomato. */
const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
    ({ className, variant = "default", ...props }, ref) => {
        const tones: Record<string, string> = {
            default: "chip-neutral",
            primary: "chip-pine",
            success: "chip-sage",
            warning: "chip-gold",
            gold: "chip-gold",
            error: "chip-tomato",
        };

        return (
            <span
                ref={ref}
                className={cn("chip font-ui", tones[variant], className)}
                {...props}
            />
        );
    }
);

Badge.displayName = "Badge";

export { Badge };
