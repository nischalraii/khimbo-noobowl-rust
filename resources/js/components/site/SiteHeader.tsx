import { cx } from './classNames';

const SCALLOP_MOBILE =
    'M0 0H390C390 6.6 382.5 12 375.0 12S360 6.6 360 0C360 6.6 352.5 12 345.0 12S330 6.6 330 0C330 6.6 322.5 12 315.0 12S300 6.6 300 0C300 6.6 292.5 12 285.0 12S270 6.6 270 0C270 6.6 262.5 12 255.0 12S240 6.6 240 0C240 6.6 232.5 12 225.0 12S210 6.6 210 0C210 6.6 202.5 12 195.0 12S180 6.6 180 0C180 6.6 172.5 12 165.0 12S150 6.6 150 0C150 6.6 142.5 12 135.0 12S120 6.6 120 0C120 6.6 112.5 12 105.0 12S90 6.6 90 0C90 6.6 82.5 12 75.0 12S60 6.6 60 0C60 6.6 52.5 12 45.0 12S30 6.6 30 0C30 6.6 22.5 12 15.0 12S0 6.6 0 0Z';
const SCALLOP_DESKTOP =
    'M0 0H1440C1440 13 1410 24 1380 24S1320 13 1320 0C1320 13 1290 24 1260 24S1200 13 1200 0C1200 13 1170 24 1140 24S1080 13 1080 0C1080 13 1050 24 1020 24S960 13 960 0C960 13 930 24 900 24S840 13 840 0C840 13 810 24 780 24S720 13 720 0C720 13 690 24 660 24S600 13 600 0C600 13 570 24 540 24S480 13 480 0C480 13 450 24 420 24S360 13 360 0C360 13 330 24 300 24S240 13 240 0C240 13 210 24 180 24S120 13 120 0C120 13 90 24 60 24S0 13 0 0Z';

type ActiveLink = 'home' | 'menu' | 'gallery';

interface SiteHeaderProps {
    active?: ActiveLink;
    cartCount?: number;
    onMenuOpen?: () => void;
    homeHref?: string;
    menuHref?: string;
    galleryHref?: string;
    orderHref?: string;
    logoSrc?: string;
    className?: string;
}

const navLinks: { key: ActiveLink; label: string }[] = [
    { key: 'home', label: 'Home' },
    { key: 'menu', label: 'Menu' },
    { key: 'gallery', label: 'Gallery' },
];

export function SiteHeader({
    active,
    cartCount = 0,
    onMenuOpen,
    homeHref = '/',
    menuHref = '/menu',
    galleryHref = '/gallery',
    orderHref = '/order',
    logoSrc,
    className,
}: SiteHeaderProps) {
    const hrefs: Record<ActiveLink, string> = {
        home: homeHref,
        menu: menuHref,
        gallery: galleryHref,
    };

    return (
        <div className={cx('font-display font-medium text-ink', className)}>
            <div
                aria-hidden="true"
                className="h-[22px] sm:hidden"
                style={{ background: 'repeating-linear-gradient(90deg, #466695 0 30px, #fff 30px 60px)' }}
            />
            <svg
                viewBox="0 0 390 12"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="-mt-px block h-3 w-full sm:hidden"
            >
                <path d={SCALLOP_MOBILE} fill="#466695" />
            </svg>
            <div
                aria-hidden="true"
                className="hidden h-10 sm:block"
                style={{ background: 'repeating-linear-gradient(90deg, #466695 0 60px, #fff 60px 120px)' }}
            />
            <svg
                viewBox="0 0 1440 24"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="-mt-px hidden h-6 w-full sm:block"
            >
                <path d={SCALLOP_DESKTOP} fill="#466695" />
            </svg>

            <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-2.5 px-4 pb-1.5 pt-2.5 sm:gap-4 sm:px-10 sm:pb-1.5 sm:pt-3.5">
                <a
                    href={homeHref}
                    className="box-border flex items-center gap-2 rounded-[14px] border-b-4 border-[#0B1220] bg-ink py-1.5 pr-3 pl-1.5 text-cream no-underline sm:gap-3 sm:rounded-2xl sm:border-b-[6px] sm:px-[18px] sm:py-2 sm:pl-2"
                >
                    <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-[10px] bg-cream text-[8px] font-bold text-blue sm:h-[42px] sm:w-[42px] sm:rounded-xl sm:text-[10px]">
                        {logoSrc ? <img src={logoSrc} alt="" className="h-full w-full object-contain" /> : 'Logo'}
                    </span>
                    <span className="text-[17px] font-black sm:text-[22px]">Khimbo Noobowl</span>
                </a>

                <nav aria-label="Main" className="hidden items-center gap-1 text-[19px] font-bold sm:flex">
                    {navLinks.map((link) => (
                        <a
                            key={link.key}
                            href={hrefs[link.key]}
                            className={cx(
                                'inline-flex min-h-11 items-center px-4 py-2.5 text-ink no-underline',
                                active === link.key &&
                                    'underline decoration-orange decoration-4 underline-offset-[6px]',
                            )}
                        >
                            {link.label}
                        </a>
                    ))}
                    <a
                        href={orderHref}
                        aria-label={cartCount > 0 ? `Your order, ${cartCount} items` : 'Your order'}
                        className="ml-2 inline-flex min-h-11 items-center gap-2.5 rounded-[14px] border-b-[5px] border-orange-edge bg-orange px-[18px] py-2.5 font-black text-ink no-underline"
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
                            <path d="M5 8h14l-1.2 12H6.2L5 8z" />
                            <path d="M9 8a3 3 0 0 1 6 0" />
                        </svg>
                        Order
                        {cartCount > 0 && (
                            <span className="inline-flex h-[26px] min-w-[26px] items-center justify-center rounded-full bg-ink text-sm text-white">
                                {cartCount}
                            </span>
                        )}
                    </a>
                </nav>

                <button
                    type="button"
                    aria-label="Open menu"
                    onClick={onMenuOpen}
                    className="flex h-11 w-11 items-center justify-center rounded-[14px] border-[2.5px] border-ink bg-white sm:hidden"
                >
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16202F"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M4 7h16M4 12h16M4 17h16" />
                    </svg>
                </button>
            </header>
        </div>
    );
}
