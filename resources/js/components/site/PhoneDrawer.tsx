import { ChunkyLink } from './ChunkyButton';
import { cx } from './classNames';

type ActiveLink = 'home' | 'menu' | 'gallery';

interface PhoneDrawerProps {
    open: boolean;
    onClose: () => void;
    active?: ActiveLink;
    homeHref?: string;
    menuHref?: string;
    galleryHref?: string;
    orderHref?: string;
    hoursText?: string;
    className?: string;
}

export function PhoneDrawer({
    open,
    onClose,
    active,
    homeHref = '/',
    menuHref = '/menu',
    galleryHref = '/gallery',
    orderHref = '/order',
    hoursText = 'Open today 11 AM to 8 PM',
    className,
}: PhoneDrawerProps) {
    if (!open) return null;

    const links: { key: ActiveLink; label: string; href: string }[] = [
        { key: 'home', label: 'Home', href: homeHref },
        { key: 'menu', label: 'Menu', href: menuHref },
        { key: 'gallery', label: 'Gallery', href: galleryHref },
    ];

    return (
        <div className={cx('fixed inset-0 z-50 flex justify-end bg-[rgba(22,32,47,0.55)]', className)}>
            <nav
                aria-label="Main"
                role="dialog"
                aria-modal="true"
                className="flex h-full w-[300px] max-w-[85vw] flex-col gap-2.5 border-l-[3px] border-ink bg-cream p-5 font-display font-medium text-ink"
            >
                <div className="flex justify-end">
                    <button
                        type="button"
                        aria-label="Close menu"
                        onClick={onClose}
                        className="flex h-11 w-11 items-center justify-center rounded-[14px] border-[2.5px] border-ink bg-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#16202F"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                    </button>
                </div>

                {links.map((link) => (
                    <a
                        key={link.key}
                        href={link.href}
                        className={cx(
                            'inline-flex min-h-11 items-center py-2 text-[26px] font-black text-ink no-underline',
                            active === link.key && 'underline decoration-orange decoration-4 underline-offset-[6px]',
                        )}
                    >
                        {link.label}
                    </a>
                ))}

                <ChunkyLink href={orderHref} className="mt-2.5">
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16202F"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M5 8h14l-1.2 12H6.2L5 8z" />
                        <path d="M9 8a3 3 0 0 1 6 0" />
                    </svg>
                    Order takeaway
                </ChunkyLink>

                <p className="font-hand mt-auto mb-0 text-xl text-blue">{hoursText}</p>
            </nav>
        </div>
    );
}
