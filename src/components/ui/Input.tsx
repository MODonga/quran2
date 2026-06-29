import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, error, ...props }, ref) => {
        return (
            <div className="w-full space-y-1">
                <input
                    ref={ref}
                    className={cn(
                        "flex h-10 w-full rounded-xl border border-muted/30 bg-white px-3 py-2 text-sm ring-offset-bg file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-50 font-ui transition-all",
                        error && "border-error focus-visible:ring-error/50",
                        className
                    )}
                    {...props}
                />
                {error && <p className="text-xs text-error font-ui">{error}</p>}
            </div>
        );
    }
);

Input.displayName = "Input";

export { Input };
