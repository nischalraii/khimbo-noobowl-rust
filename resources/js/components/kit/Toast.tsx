import { cx } from './classNames';
import { KitIcon } from './icons';
import { StaffButton } from './StaffButton';

export type ToastVariant = 'order' | 'success' | 'error';

interface ToastProps {
    variant?: ToastVariant;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
    onDismiss?: () => void;
    className?: string;
}

export function Toast({
    variant = 'success',
    title,
    description,
    actionLabel,
    onAction,
    onDismiss,
    className,
}: ToastProps) {
    if (variant === 'order') {
        return (
            <div
                role="status"
                className={cx(
                    'flex w-full max-w-[380px] items-center gap-3 rounded-2xl bg-ink p-3.5 pl-4 font-sans text-white shadow-[0_14px_30px_rgba(22,32,47,.3)]',
                    className,
                )}
            >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange text-ink">
                    <KitIcon name="bell" size={22} />
                </span>
                <div className="min-w-0 flex-1">
                    <b className="block text-sm">{title}</b>
                    {description && <p className="mt-0.5 mb-0 text-[13px] text-input-border">{description}</p>}
                </div>
                {actionLabel && (
                    <StaffButton className="min-h-11 px-3" onClick={onAction}>
                        {actionLabel}
                    </StaffButton>
                )}
                {onDismiss && (
                    <button
                        type="button"
                        aria-label="Dismiss notification"
                        onClick={onDismiss}
                        className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-input-border hover:bg-[#22324D] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue"
                    >
                        <KitIcon name="x" size={18} />
                    </button>
                )}
            </div>
        );
    }

    const isError = variant === 'error';

    return (
        <div
            role={isError ? 'alert' : 'status'}
            className={cx(
                'flex w-full max-w-[360px] items-center gap-3 rounded-2xl border-2 bg-white p-3.5 font-sans text-ink shadow-[0_14px_30px_rgba(22,32,47,.18)]',
                isError ? 'border-[#F1A9A0]' : 'border-[#9BD1B3]',
                className,
            )}
        >
            <span className={isError ? 'shrink-0 text-[#9B1C1C]' : 'shrink-0 text-[#1E6B43]'}>
                <KitIcon name={isError ? 'warning' : 'check'} size={22} />
            </span>
            <div className="min-w-0 flex-1">
                <b className="block text-sm">{title}</b>
                {description && (
                    <span className={cx('text-[13px]', isError ? 'text-[#9B1C1C]' : 'text-[#4A5568]')}>
                        {description}
                    </span>
                )}
            </div>
            {actionLabel && (
                <StaffButton variant="ghost" className="min-h-11 px-2.5" onClick={onAction}>
                    {actionLabel}
                </StaffButton>
            )}
        </div>
    );
}
