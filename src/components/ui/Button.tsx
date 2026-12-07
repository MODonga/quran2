import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
    size?: "sm" | "md" | "lg";
}

/**
 * Spec variants: primary is a 52px pine pill (40px inside the nav), secondary
 * is a 44px hairline rectangle, ghost is text, destructive is tomato.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "primary", size = "md", ...props }, ref) => {
        const variants: Record<string, string> = {
            primary: "btn-primary",
            secondary: "btn-secondary",
            outline: "btn-secondary",
            ghost: "btn-ghost",
            danger: "btn-destructive",
        };

        const sizes: Record<string, string> = {
            sm: variant === "primary" ? "h-10 px-4 text-sm" : "h-9 px-3 text-sm",
            md: "",
            lg: variant === "primary" ? "h-[52px] text-[15px]" : "",
        };

        return (
            <button
                ref={ref}
                className={cn("btn font-ui", variants[variant], sizes[size], className)}
                {...props}
            />
        );
    }
);

Button.displayName = "Button";

export { Button };
