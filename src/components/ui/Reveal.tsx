import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface RevealProps {
    children: ReactNode;
    className?: string;
    /** Kept for call sites; this direction has no motion, so it does nothing. */
    delay?: number;
}

/** Zero motion: content is always visible, nothing slides or fades in. */
export default function Reveal({ children, className }: RevealProps) {
    if (!className) return <>{children}</>;
    return <div className={cn(className)}>{children}</div>;
}
