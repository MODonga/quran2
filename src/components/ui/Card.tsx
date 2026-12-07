import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    /** Adds the hover lift reserved for cards that are links or respond to a pointer. */
    interactive?: boolean;
}

/** Surface + 1px hairline + 24px radius. Borders do the work; shadows are for floating things. */
const Card = forwardRef<HTMLDivElement, CardProps>(
    ({ className, interactive = false, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={cn("card", interactive && "card-hover", className)}
                {...props}
            />
        );
    }
);

Card.displayName = "Card";

export { Card };
