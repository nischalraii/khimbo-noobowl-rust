import type { ReactNode } from 'react';

import { cx } from './classNames';
import { KitIcon } from './icons';

export type OrderStatus =
    | 'waiting_acceptance'
    | 'waiting_payment'
    | 'in_kitchen'
    | 'ready'
    | 'served'
    | 'paid'
    | 'cancelled'
    | 'expired';

export type DishStatus = 'new' | 'preparing' | 'ready' | 'served' | 'removed';

export type BadgeTone =
    | 'neutral'
    | 'blue'
    | 'orange'
    | 'success'
    | 'danger'
    | 'ink'
    | 'peach'
    | 'brown'
    | 'outline-blue'
    | 'outline-orange'
    | 'outline-success'
    | 'outline-danger'
    | 'outline-amber'
    | 'outline-grey';

const toneClasses: Record<BadgeTone, string> = {
    neutral: 'bg-[#F1EEEA] text-[#374151]',
    blue: 'bg-[#EEF3FA] text-[#2F4A72]',
    orange: 'bg-[#FFF3E3] text-[#8A3D00]',
    success: 'bg-[#E6F4EC] text-[#1E6B43]',
    danger: 'bg-[#FDECEA] text-[#9B1C1C]',
    ink: 'bg-ink text-white',
    peach: 'bg-[#FFE2C2] text-[#8A3D00]',
    brown: 'bg-cream text-wood',
    'outline-blue': 'border-[1.5px] border-blue bg-[#DCE6F4] text-[#2F4A72]',
    'outline-orange': 'border-[1.5px] border-orange bg-[#FFE2C2] text-[#8A3D00]',
    'outline-success': 'border-[1.5px] border-success bg-[#E6F4EC] text-[#1E6B43]',
    'outline-danger': 'border-[1.5px] border-danger bg-[#FDECEA] text-[#9B1C1C]',
    'outline-amber': 'border-[1.5px] border-[#B45309] bg-[#F1EEEA] text-[#374151]',
    'outline-grey': 'border-[1.5px] border-[#9CA3AF] bg-white text-[#374151]',
};

interface StaffBadgeProps {
    children: ReactNode;
    tone?: BadgeTone;
    dotColor?: string;
    icon?: ReactNode;
    className?: string;
}

export function StaffBadge({ children, tone = 'neutral', dotColor, icon, className }: StaffBadgeProps) {
    return (
        <span
            className={cx(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-xs leading-tight font-semibold whitespace-nowrap',
                toneClasses[tone],
                className,
            )}
        >
            {dotColor && (
                <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: dotColor }}
                />
            )}
            {icon}
            {children}
        </span>
    );
}

interface OrderStatusMeta {
    label: string;
    tone: BadgeTone;
    dotColor: string;
}

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
    waiting_acceptance: { label: 'Waiting for acceptance', tone: 'orange', dotColor: '#F48F27' },
    waiting_payment: { label: 'Waiting for payment', tone: 'orange', dotColor: '#B45309' },
    in_kitchen: { label: 'In kitchen', tone: 'blue', dotColor: '#466695' },
    ready: { label: 'Ready', tone: 'success', dotColor: '#2F8F5B' },
    served: { label: 'Served', tone: 'neutral', dotColor: '#6B7280' },
    paid: { label: 'Paid', tone: 'ink', dotColor: '#2F8F5B' },
    cancelled: { label: 'Cancelled', tone: 'danger', dotColor: '#B42318' },
    expired: { label: 'Expired', tone: 'danger', dotColor: '#B42318' },
};

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
    const meta = ORDER_STATUS_META[status];
    return (
        <StaffBadge tone={meta.tone} dotColor={meta.dotColor} className={className}>
            {meta.label}
        </StaffBadge>
    );
}

interface DishStatusMeta {
    label: string;
    tone: BadgeTone;
    icon: 'plus' | 'kitchen' | 'check' | 'x';
}

export const DISH_STATUS_META: Record<DishStatus, DishStatusMeta> = {
    new: { label: 'New', tone: 'orange', icon: 'plus' },
    preparing: { label: 'Preparing', tone: 'blue', icon: 'kitchen' },
    ready: { label: 'Ready', tone: 'success', icon: 'check' },
    served: { label: 'Served', tone: 'neutral', icon: 'check' },
    removed: { label: 'Removed', tone: 'danger', icon: 'x' },
};

export function DishStatusBadge({
    status,
    className,
    large = false,
}: {
    status: DishStatus;
    className?: string;
    large?: boolean;
}) {
    const meta = DISH_STATUS_META[status];
    return (
        <StaffBadge
            tone={meta.tone}
            icon={<KitIcon name={meta.icon} size={large ? 16 : 14} strokeWidth={2.4} />}
            className={cx(large && 'px-3 py-2 text-sm', className)}
        >
            {meta.label}
        </StaffBadge>
    );
}
