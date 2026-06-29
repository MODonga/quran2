import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: "primary" | "success" | "warning" | "error" | "default";
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
    ({ className, variant = "default", ...props }, ref) => {
        return (
            <span
                ref={ref}
                className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 font-ui",
                    {
                        "border-transparent bg-primary/10 text-primary": variant === "primary",
                        "border-transparent bg-success/10 text-success": variant === "success",
                        "border-transparent bg-yellow-100 text-yellow-700": variant === "warning",
                        "border-transparent bg-error/10 text-error": variant === "error",
                        "border-transparent bg-muted/10 text-muted": variant === "default",
                    },
                    className
                )}
                {...props}
            />
        );
    }
);

Badge.displayName = "Badge";

export { Badge };
