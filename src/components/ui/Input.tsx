import { InputHTMLAttributes, forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    error?: string;
    label?: string;
    hint?: string;
}

/** 52px, 12px radius, hairline-strong border, pine focus ring. */
const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, error, label, hint, id, ...props }, ref) => {
        const autoId = useId();
        const inputId = id ?? autoId;

        return (
            <div className="w-full">
                {label && (
                    <label htmlFor={inputId} className="field-label font-ui">
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    aria-invalid={error ? true : undefined}
                    className={cn("input", error && "is-error", className)}
                    {...props}
                />
                {error ? (
                    <p className="helper-error mt-2 font-ui">{error}</p>
                ) : hint ? (
                    <p className="helper mt-2 font-ui">{hint}</p>
                ) : null}
            </div>
        );
    }
);

Input.displayName = "Input";

export { Input };
