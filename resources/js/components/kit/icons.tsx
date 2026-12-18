import type { ReactNode } from 'react';

export type IconName =
    | 'plus'
    | 'minus'
    | 'chevron-down'
    | 'chevron-right'
    | 'chevron-left'
    | 'search'
    | 'calendar'
    | 'clock'
    | 'check'
    | 'x'
    | 'warning'
    | 'filter'
    | 'download'
    | 'edit'
    | 'trash'
    | 'more'
    | 'bell'
    | 'volume'
    | 'logout'
    | 'today'
    | 'front'
    | 'kitchen'
    | 'floor'
    | 'bill'
    | 'menu'
    | 'discount'
    | 'homepage'
    | 'gallery'
    | 'tables'
    | 'reports'
    | 'feedback'
    | 'staff'
    | 'log'
    | 'settings'
    | 'eye'
    | 'eye-off'
    | 'card'
    | 'qr'
    | 'split'
    | 'receipt'
    | 'box'
    | 'drag';

const iconPaths: Record<IconName, ReactNode> = {
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    'chevron-down': <path d="m5 9 7 7 7-7" />,
    'chevron-right': <path d="m9 5 7 7-7 7" />,
    'chevron-left': <path d="m15 5-7 7 7 7" />,
    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
        </>
    ),
    calendar: (
        <>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M3 10h18M8 3v4M16 3v4" />
        </>
    ),
    clock: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </>
    ),
    check: <path d="m5 12 5 5 9-10" />,
    x: <path d="M6 6l12 12M18 6 6 18" />,
    warning: (
        <>
            <path d="M12 3 2 20h20z" />
            <path d="M12 10v4M12 17v.5" />
        </>
    ),
    filter: <path d="M3 5h18l-7 8v6l-4 2v-8z" />,
    download: <path d="M12 4v12M7 11l5 5 5-5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />,
    edit: (
        <>
            <path d="M4 20h4L19 9l-4-4L4 16z" />
            <path d="m13 7 4 4" />
        </>
    ),
    trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
    more: (
        <>
            <circle cx="5" cy="12" r="1.5" />
            <circle cx="12" cy="12" r="1.5" />
            <circle cx="19" cy="12" r="1.5" />
        </>
    ),
    bell: (
        <>
            <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" />
            <path d="M10 20a2 2 0 0 0 4 0" />
        </>
    ),
    volume: (
        <>
            <path d="M11 5 6 9H3v6h3l5 4z" />
            <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
        </>
    ),
    logout: <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />,
    today: (
        <>
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M8 9h8M8 13h8M8 17h4" />
        </>
    ),
    front: (
        <>
            <path d="M4 5h16v14H4z" />
            <path d="M8 9h8M8 13h5" />
        </>
    ),
    kitchen: (
        <>
            <path d="M6 11h12v6a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" />
            <path d="M4 11h16M9 7q0-2 2-2M13 7q0-2 2-2" />
        </>
    ),
    floor: (
        <>
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
        </>
    ),
    bill: (
        <>
            <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
            <path d="M9 8h6M9 12h6" />
        </>
    ),
    menu: (
        <>
            <path d="M7 4h10l2 3v13H5V7z" />
            <path d="M9 11h6M9 15h4" />
        </>
    ),
    discount: (
        <>
            <path d="M4 20 20 4" />
            <circle cx="7" cy="7" r="2.5" />
            <circle cx="17" cy="17" r="2.5" />
        </>
    ),
    homepage: (
        <>
            <path d="M3 11 12 4l9 7v9H3z" />
            <path d="M9 20v-6h6v6" />
        </>
    ),
    gallery: (
        <>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <circle cx="8" cy="10" r="1.5" />
            <path d="m21 16-5-5-8 8" />
        </>
    ),
    tables: (
        <>
            <rect x="4" y="8" width="16" height="5" rx="1.5" />
            <path d="M7 13v6M17 13v6" />
        </>
    ),
    reports: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
    feedback: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" />,
    staff: (
        <>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.5 20c.5-4 3.2-6 6.5-6s6 2 6.5 6M16 5a3 3 0 0 1 0 6M18 14c2 .7 3.4 2.7 3.5 6" />
        </>
    ),
    log: (
        <>
            <path d="M5 4h14v16H5z" />
            <path d="M9 8h6M9 12h6M9 16h4" />
        </>
    ),
    settings: (
        <>
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
        </>
    ),
    eye: (
        <>
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
        </>
    ),
    'eye-off': (
        <>
            <path d="M3 3l18 18M10.6 5.1A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3.3 4.3M6.5 6.7A18 18 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 4.4-1" />
            <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </>
    ),
    card: (
        <>
            <rect x="2" y="6" width="20" height="12" rx="2" />
            <circle cx="12" cy="12" r="3" />
            <path d="M6 9v6M18 9v6" />
        </>
    ),
    qr: (
        <>
            <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2M14 18h2v2M18 18h2v2" />
        </>
    ),
    split: <path d="M12 3v18M7 8l-3 4 3 4M17 8l3 4-3 4" />,
    receipt: (
        <>
            <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
            <path d="M9 8h6M9 12h6" />
        </>
    ),
    box: (
        <>
            <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
            <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
        </>
    ),
    drag: (
        <>
            <circle cx="9" cy="6" r="1.2" />
            <circle cx="15" cy="6" r="1.2" />
            <circle cx="9" cy="12" r="1.2" />
            <circle cx="15" cy="12" r="1.2" />
            <circle cx="9" cy="18" r="1.2" />
            <circle cx="15" cy="18" r="1.2" />
        </>
    ),
};

interface KitIconProps {
    name: IconName;
    size?: number;
    strokeWidth?: number;
    className?: string;
}

export function KitIcon({ name, size = 18, strokeWidth = 2, className }: KitIconProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            {iconPaths[name]}
        </svg>
    );
}
