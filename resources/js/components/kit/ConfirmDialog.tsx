import { useEffect, useId } from 'react';
import type { ReactNode } from 'react';

import { cx } from './classNames';
import { KitIcon } from './icons';
import type { IconName } from './icons';
import { StaffButton } from './StaffButton';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description?: string;
    confirmLabel: string;
    cancelLabel?: string;
    tone?: 'danger' | 'primary';
    icon?: IconName;
    children?: ReactNode;
    onConfirm: () => void;
    onCancel: () => void;
    inline?: boolean;
    className?: string;
}

export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel,
    cancelLabel = 'Cancel',
    tone = 'danger',
    icon,
    children,
    onConfirm,
    onCancel,
    inline = false,
    className,
}: ConfirmDialogProps) {
    const titleId = useId();

    useEffect(() => {
        if (!open || inline) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onCancel();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [open, inline, onCancel]);

    if (!open) return null;

    const isDanger = tone === 'danger';
    const iconName = icon ?? (isDanger ? 'trash' : 'warning');

    const dialog = (
        <div
            role="dialog"
            aria-modal={inline ? undefined : true}
            aria-labelledby={titleId}
            className={cx(
                'w-full max-w-[440px] rounded-[18px] border-2 border-ink bg-white p-6 font-sans text-ink shadow-[0_14px_30px_rgba(22,32,47,.22)]',
                className,
            )}
        >
            <span
                className={cx(
                    'flex h-12 w-12 items-center justify-center rounded-[14px]',
                    isDanger ? 'bg-[#FDECEA] text-danger' : 'bg-[#EEF3FA] text-[#2F4A72]',
                )}
            >
                <KitIcon name={iconName} size={24} />
            </span>
            <h3 id={titleId} className="mt-3.5 mb-0 text-xl font-semibold">
                {title}
            </h3>
            {description && <p className="mt-1.5 mb-0 text-sm leading-normal text-[#4A5568]">{description}</p>}
            {children && <div className="mt-3.5">{children}</div>}
            <div className="mt-[18px] flex justify-end gap-2.5">
                <StaffButton variant="secondary" onClick={onCancel} autoFocus>
                    {cancelLabel}
                </StaffButton>
                <StaffButton variant={isDanger ? 'danger' : 'primary'} onClick={onConfirm}>
                    {confirmLabel}
                </StaffButton>
            </div>
        </div>
    );

    if (inline) return dialog;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
            onKeyDown={(event) => {
                if (event.key === 'Escape') onCancel();
            }}
        >
            {dialog}
        </div>
    );
}
