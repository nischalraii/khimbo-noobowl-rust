import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import type { SharedProps, StaffRole } from '../types';
import { KitIcon, StaffButton, StaffIconButton, StaffSidebar, type IconName, type StaffNavGroup } from './kit';

const roleLabels: Record<StaffRole, string> = {
    admin: 'Admin',
    front: 'Front',
    kitchen: 'Kitchen',
};

const adminNavGroups: StaffNavGroup[] = [
    {
        label: 'LIVE',
        items: [
            { id: 'today', label: 'Today', href: '/admin', icon: 'today' },
            { id: 'front', label: 'Front · orders', href: '/staff/live', icon: 'front' },
            { id: 'kitchen', label: 'Kitchen screen', href: '/kitchen', icon: 'kitchen' },
            { id: 'floor', label: 'Floor map', href: '/staff/tables', icon: 'floor' },
            { id: 'bills', label: 'Bills', href: '/staff/orders', icon: 'bill' },
        ],
    },
    {
        label: 'MANAGE',
        items: [
            { id: 'menu', label: 'Menu', href: '/admin/menu', icon: 'menu' },
            { id: 'discounts', label: 'Discounts', href: '/admin/discounts', icon: 'discount' },
            { id: 'homepage', label: 'Homepage', href: '/admin/homepage', icon: 'homepage' },
            { id: 'gallery', label: 'Gallery', href: '/admin/gallery', icon: 'gallery' },
            { id: 'tables', label: 'Tables and QR', href: '/admin/tables', icon: 'tables' },
        ],
    },
    {
        label: 'OWNER',
        items: [
            { id: 'reports', label: 'Reports', href: '/admin/reports/sales', icon: 'reports' },
            { id: 'feedback', label: 'Feedback', href: '/admin/feedback', icon: 'feedback' },
            { id: 'staff', label: 'Staff', href: '/admin/staff', icon: 'staff' },
            { id: 'log', label: 'Audit log', href: '/admin/log', icon: 'log' },
            { id: 'settings', label: 'Settings', href: '/admin/settings', icon: 'settings' },
        ],
    },
];

const mobileTabs: Array<{ id: string; label: string; href: string; icon: IconName }> = [
    { id: 'today', label: 'Today', href: '/admin', icon: 'today' },
    { id: 'orders', label: 'Orders', href: '/admin/orders', icon: 'bill' },
    { id: 'reports', label: 'Reports', href: '/admin/reports/sales', icon: 'reports' },
    { id: 'menu', label: 'Menu', href: '/admin/menu', icon: 'menu' },
];

function matchesHref(pathname: string, href: string) {
    if (href === '/admin') {
        return pathname === '/admin';
    }

    return pathname === href || pathname.startsWith(`${href}/`);
}

function staffInitials(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);

    if (parts.length === 0) {
        return '?';
    }

    return parts
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

interface AdminLayoutProps {
    title: string;
    children: ReactNode;
}

export function AdminLayout({ title, children }: AdminLayoutProps) {
    const { url, props } = usePage<SharedProps>();
    const staff = props.auth?.user ?? null;
    const roleLabel = staff ? (roleLabels[staff.role] ?? staff.role) : '';
    const pathname = url.split('?')[0] ?? '/admin';
    const [moreOpen, setMoreOpen] = useState(false);

    const activeId =
        adminNavGroups.flatMap((group) => group.items).find((item) => matchesHref(pathname, item.href))?.id ?? '';

    useEffect(() => {
        if (!moreOpen) {
            return;
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setMoreOpen(false);
            }
        }

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [moreOpen]);

    function logout() {
        setMoreOpen(false);
        router.post('/staff/logout');
    }

    return (
        <>
            <Head title={title} />

            <div className="min-h-screen bg-cream font-sans text-ink">
                <div className="flex min-h-screen">
                    <div className="sticky top-0 hidden h-screen shrink-0 md:block">
                        <StaffSidebar
                            groups={adminNavGroups}
                            activeId={activeId}
                            user={
                                staff
                                    ? {
                                          name: staff.name,
                                          role: roleLabel,
                                          initials: staffInitials(staff.name),
                                      }
                                    : undefined
                            }
                            onLogout={logout}
                            className="h-full"
                        />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col pb-[72px] md:pb-0">
                        <header className="flex items-center gap-3 bg-ink px-4 py-3.5 text-white md:border-b-2 md:border-card-border md:bg-white md:px-6 md:text-ink">
                            <h1 className="m-0 font-display text-[21px] leading-tight font-black md:text-[28px]">
                                {title}
                            </h1>
                        </header>
                        <main className="flex-1 p-3 md:p-6">{children}</main>
                    </div>
                </div>

                <nav
                    aria-label="Main"
                    className="fixed inset-x-0 bottom-0 z-30 flex border-t-2 border-card-border bg-white px-1 pt-1.5 pb-3 font-sans md:hidden"
                >
                    {mobileTabs.map((item) => {
                        const isActive = matchesHref(pathname, item.href);

                        return (
                            <a
                                key={item.id}
                                href={item.href}
                                aria-current={isActive ? 'page' : undefined}
                                className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] no-underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue ${
                                    isActive ? 'font-bold text-[#C2600A]' : 'text-[#4A5568]'
                                }`}
                            >
                                <KitIcon name={item.icon} size={20} />
                                {item.label}
                            </a>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => setMoreOpen(true)}
                        aria-expanded={moreOpen}
                        aria-controls="admin-more-sheet"
                        className={`flex min-h-11 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-0 bg-transparent py-1.5 font-sans text-[11px] focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:outline-none ${
                            moreOpen ? 'font-bold text-[#C2600A]' : 'text-[#4A5568]'
                        }`}
                    >
                        <KitIcon name="more" size={20} />
                        More
                    </button>
                </nav>

                {moreOpen && (
                    <div className="fixed inset-0 z-40 md:hidden">
                        <button
                            type="button"
                            aria-label="Close menu"
                            onClick={() => setMoreOpen(false)}
                            className="absolute inset-0 border-0 bg-ink/60"
                        />
                        <div
                            id="admin-more-sheet"
                            role="dialog"
                            aria-modal="true"
                            aria-label="All admin sections"
                            className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t-[3px] border-ink bg-cream p-4 pb-6 shadow-[0_-12px_32px_rgba(22,32,47,0.25)]"
                        >
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <h2 className="m-0 font-display text-2xl font-black">More</h2>
                                <StaffIconButton
                                    label="Close menu"
                                    variant="secondary"
                                    onClick={() => setMoreOpen(false)}
                                >
                                    <KitIcon name="x" size={18} />
                                </StaffIconButton>
                            </div>

                            <div className="flex flex-col gap-4">
                                {adminNavGroups.map((group) => (
                                    <div key={group.label ?? 'group'}>
                                        {group.label && (
                                            <p className="mt-0 mb-1.5 px-1 text-[11px] font-semibold tracking-[1px] text-blue">
                                                {group.label}
                                            </p>
                                        )}
                                        <div className="divide-y divide-[#F1EEEA] overflow-hidden rounded-2xl border-2 border-card-border bg-white">
                                            {group.items.map((item) => {
                                                const isActive = matchesHref(pathname, item.href);

                                                return (
                                                    <a
                                                        key={item.id}
                                                        href={item.href}
                                                        onClick={() => setMoreOpen(false)}
                                                        aria-current={isActive ? 'page' : undefined}
                                                        className={`flex min-h-11 items-center gap-2.5 px-3 py-2 text-[15px] no-underline focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:outline-none ${
                                                            isActive ? 'bg-orange font-semibold text-ink' : 'text-ink'
                                                        }`}
                                                    >
                                                        {item.icon && <KitIcon name={item.icon} size={18} />}
                                                        <span className="flex-1">{item.label}</span>
                                                    </a>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {staff && (
                                <div className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-card-border bg-white p-3">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange text-sm font-bold text-ink">
                                        {staffInitials(staff.name)}
                                    </span>
                                    <div className="min-w-0 flex-1 text-[13px]">
                                        <b className="block truncate">{staff.name}</b>
                                        <span className="text-[#4A5568]">{roleLabel}</span>
                                    </div>
                                </div>
                            )}

                            <StaffButton variant="secondary" fullWidth className="mt-3" onClick={logout}>
                                Log out
                            </StaffButton>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
