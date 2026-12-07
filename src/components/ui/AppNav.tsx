'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import ThemeToggle from '@/components/ui/ThemeToggle';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';

const LINKS = [
    { href: '/quran/dashboard', label: 'مراجعة القرآن' },
    { href: '/hadith/dashboard', label: 'الأحاديث' },
    { href: '/quran/stats', label: 'الإحصائيات' },
    { href: '/profile', label: 'ملفي' },
];

/** 64px sticky paper nav: wordmark, 14px links, one pine pill, theme toggle. */
export default function AppNav() {
    const pathname = usePathname();
    const router = useRouter();
    const logout = useAuthStore((state) => state.logout);
    const user = useAuthStore((state) => state.user);

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    return (
        <header className="nav-glass">
            <div className="shell flex h-16 items-center justify-between gap-4">
                <Link
                    href="/quran/dashboard"
                    className="font-display text-[20px] font-bold leading-none text-ink no-underline"
                >
                    منصة حفظ القرآن
                </Link>

                <nav className="hidden items-center gap-6 md:flex" aria-label="التنقل الرئيسي">
                    {LINKS.map((link) => {
                        const active = pathname === link.href || pathname.startsWith(link.href + '/');
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'relative pb-1 font-ui text-sm font-medium no-underline transition-colors',
                                    active
                                        ? 'text-ink after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-ink'
                                        : 'text-ink-2 hover:text-ink'
                                )}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    {user?.name && (
                        <span className="hidden font-ui text-sm text-ink-2 sm:inline">
                            {user.name.split(' ')[0]}
                        </span>
                    )}
                    <button onClick={handleLogout} className="btn btn-secondary h-10 font-ui text-sm">
                        خروج
                    </button>
                </div>
            </div>

            {/* Mobile: the same links as one scrollable strip, so nothing is unreachable on a phone. */}
            <nav className="shell flex gap-5 overflow-x-auto pb-2 md:hidden" aria-label="التنقل الرئيسي">
                {LINKS.map((link) => {
                    const active = pathname === link.href || pathname.startsWith(link.href + '/');
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                                'shrink-0 pb-1 font-ui text-[13px] font-medium no-underline transition-colors',
                                active
                                    ? 'border-b border-ink text-ink'
                                    : 'border-b border-transparent text-ink-2 hover:text-ink'
                            )}
                        >
                            {link.label}
                        </Link>
                    );
                })}
            </nav>
        </header>
    );
}
