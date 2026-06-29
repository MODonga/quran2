import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
    size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "primary", size = "md", ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    "inline-flex items-center justify-center rounded-xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-50 font-ui",
                    {
                        "bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/20":
                            variant === "primary",
                        "bg-secondary text-primary hover:bg-secondary/80":
                            variant === "secondary",
                        "border-2 border-primary/20 bg-transparent text-primary hover:bg-primary/5":
                            variant === "outline",
                        "bg-transparent text-primary hover:bg-primary/10":
                            variant === "ghost",
                        "bg-error text-white hover:bg-error/90": variant === "danger",
                        "h-8 px-3 text-sm": size === "sm",
                        "h-10 px-6 text-base": size === "md",
                        "h-12 px-8 text-lg": size === "lg",
                    },
                    className
                )}
                {...props}
            />
        );
    }
);

Button.displayName = "Button";

export { Button };
