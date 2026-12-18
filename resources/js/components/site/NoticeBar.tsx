import type { ReactNode } from 'react';

import { cx } from './classNames';

export type NoticeVariant = 'paused' | 'discount' | 'danger' | 'warning' | 'success' | 'toast';

interface NoticeBarProps {
    variant: NoticeVariant;
    children: ReactNode;
    title?: ReactNode;
    badge?: ReactNode;
    action?: ReactNode;
    className?: string;
}

export function NoticeBar({ variant, children, title, badge, action, className }: NoticeBarProps) {
    if (variant === 'paused') {
        return (
            <div
                role="status"
                className={cx(
                    'rounded-xl bg-ink px-4 py-3 font-display text-[15px] font-bold text-white sm:text-base',
                    className,
                )}
            >
                {children}
            </div>
        );
    }

    if (variant === 'discount') {
        return (
            <div
                role="status"
                className={cx(
                    'flex items-center gap-3 rounded-2xl border-[3px] border-dashed border-orange bg-[#FFE2C2] px-4 py-2.5 font-display text-[15px] font-bold text-ink sm:text-[17px]',
                    className,
                )}
            >
                {badge && (
                    <span className="shrink-0 rounded-[10px] bg-orange px-2.5 py-1 font-black text-ink">{badge}</span>
                )}
                <span>{children}</span>
            </div>
        );
    }

    if (variant === 'toast') {
        return (
            <div
                role="status"
                className={cx(
                    'flex items-center justify-between gap-3 rounded-2xl bg-ink px-3 py-3 pl-[18px] font-display font-bold text-white shadow-[0_8px_0_rgba(22,32,47,0.2)]',
                    className,
                )}
            >
                <span>{children}</span>
                {action}
            </div>
        );
    }

    const isDanger = variant === 'danger';
    const isWarning = variant === 'warning';
    const isSuccess = variant === 'success';

    return (
        <div
            role={isDanger ? 'alert' : 'status'}
            className={cx(
                'rounded-[14px] border-[2.5px] p-3.5 font-display text-[15px] text-ink',
                isDanger && 'border-danger bg-[#FDECEA]',
                isWarning && 'border-orange bg-[#FFF3E3]',
                isSuccess && 'border-[#1E6B43] bg-[#E6F4EC]',
                className,
            )}
        >
            {title && <b className={cx(isDanger && 'text-[#9B1C1C]', isSuccess && 'text-[#1E6B43]')}>{title}</b>}{' '}
            {children}
        </div>
    );
}
