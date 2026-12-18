import { cx } from './classNames';
import { KitIcon } from './icons';
import type { IconName } from './icons';
import { StaffIconButton } from './StaffButton';

export interface StaffNavItem {
    id: string;
    label: string;
    href: string;
    icon?: IconName;
    badge?: string;
}

export interface StaffNavGroup {
    label?: string;
    items: StaffNavItem[];
}

export interface StaffUser {
    name: string;
    role: string;
    initials?: string;
}

interface StaffSidebarProps {
    groups: StaffNavGroup[];
    activeId: string;
    brand?: string;
    user?: StaffUser;
    onLogout?: () => void;
    className?: string;
}

export function StaffSidebar({
    groups,
    activeId,
    brand = 'Khimbo Staff',
    user,
    onLogout,
    className,
}: StaffSidebarProps) {
    return (
        <aside className={cx('flex w-[248px] shrink-0 flex-col bg-ink font-sans text-white', className)}>
            <div
                aria-hidden="true"
                className="h-3.5 shrink-0"
                style={{ backgroundImage: 'repeating-linear-gradient(90deg, #466695 0 24px, #fff 24px 48px)' }}
            />
            <div className="flex items-center gap-2.5 px-4 pt-[18px] pb-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-[9px] text-blue">
                    Logo
                </span>
                <span className="font-display text-xl font-black">{brand}</span>
            </div>
            <nav aria-label="Staff navigation" className="flex flex-col gap-0.5 overflow-y-auto px-3 py-1.5">
                {groups.map((group, groupIndex) => (
                    <div key={group.label ?? groupIndex} className="flex flex-col gap-0.5">
                        {group.label && (
                            <p className="mt-2.5 mb-1 px-3 text-[11px] tracking-[1px] text-[#8FA3C4]">{group.label}</p>
                        )}
                        {group.items.map((item) => {
                            const isActive = item.id === activeId;
                            return (
                                <a
                                    key={item.id}
                                    href={item.href}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={cx(
                                        'flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] no-underline transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue',
                                        isActive
                                            ? 'bg-orange font-semibold text-ink'
                                            : 'text-[#E4EAF3] hover:bg-[#22324D]',
                                    )}
                                >
                                    {item.icon && <KitIcon name={item.icon} size={18} />}
                                    <span className="flex-1">{item.label}</span>
                                    {item.badge && (
                                        <span className="rounded-full bg-danger px-2 py-0.5 text-[11px] font-semibold text-white">
                                            {item.badge}
                                        </span>
                                    )}
                                </a>
                            );
                        })}
                    </div>
                ))}
            </nav>
            {user && (
                <div className="mt-auto flex items-center gap-2.5 border-t border-[#2A3A57] p-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange text-sm font-bold text-ink">
                        {user.initials ?? user.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1 text-[13px]">
                        <b className="block truncate">{user.name}</b>
                        <span className="text-[#8FA3C4]">{user.role}</span>
                    </div>
                    <StaffIconButton label="Log out" variant="ghost" onClick={onLogout} className="text-[#E4EAF3]">
                        <KitIcon name="logout" size={18} />
                    </StaffIconButton>
                </div>
            )}
        </aside>
    );
}

export interface StaffBottomTab {
    id: string;
    label: string;
    href: string;
    icon?: IconName;
}

interface StaffBottomTabsProps {
    items: StaffBottomTab[];
    activeId: string;
    className?: string;
}

export function StaffBottomTabs({ items, activeId, className }: StaffBottomTabsProps) {
    return (
        <nav
            aria-label="Main"
            className={cx('flex border-t-2 border-card-border bg-white px-1 pt-1.5 pb-3 font-sans', className)}
        >
            {items.map((item) => {
                const isActive = item.id === activeId;
                return (
                    <a
                        key={item.id}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={cx(
                            'flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] no-underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue',
                            isActive ? 'font-bold text-[#C2600A]' : 'text-[#4A5568]',
                        )}
                    >
                        {item.icon && <KitIcon name={item.icon} size={20} />}
                        {item.label}
                    </a>
                );
            })}
        </nav>
    );
}
