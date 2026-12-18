import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

import { cx } from './classNames';

export type StaffButtonVariant = 'primary' | 'blue' | 'secondary' | 'ghost' | 'danger' | 'success';
export type StaffButtonSize = 'default' | 'large';

interface StyleOptions {
    variant?: StaffButtonVariant;
    size?: StaffButtonSize;
    pressed?: boolean;
    fullWidth?: boolean;
    className?: string;
}

export function staffButtonClasses({
    variant = 'primary',
    size = 'default',
    pressed = false,
    fullWidth = false,
    className,
}: StyleOptions = {}) {
    const isSolid = variant === 'primary' || variant === 'blue' || variant === 'danger' || variant === 'success';

    return cx(
        'box-border inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-0 px-[18px] font-sans text-[15px] font-semibold whitespace-nowrap text-ink no-underline transition-[filter,box-shadow,translate] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-[3px] focus-visible:ring-offset-cream',
        'disabled:cursor-not-allowed disabled:border-0 disabled:bg-[#F1EEEA] disabled:text-[#8A8A8A] disabled:shadow-none disabled:translate-y-0',
        size === 'large' ? 'min-h-14 rounded-[14px] px-6 text-[17px]' : 'min-h-11',
        fullWidth && 'w-full',
        variant === 'primary' && 'border-b-4 border-orange-edge bg-orange text-ink',
        variant === 'blue' && 'border-b-4 border-blue-edge bg-blue text-white',
        variant === 'secondary' && 'border-2 border-ink bg-white text-ink',
        variant === 'ghost' && 'bg-transparent text-[#2F4A72]',
        variant === 'danger' && 'border-b-4 border-[#7A1A12] bg-danger text-white',
        variant === 'success' && 'border-b-4 border-[#1E6B43] bg-success text-white',
        isSolid &&
            'active:translate-y-0.5 active:border-b-2 hover:brightness-[1.06] hover:shadow-[0_4px_10px_rgba(22,32,47,.15)]',
        variant === 'secondary' &&
            'active:translate-y-0.5 active:border-b-2 hover:brightness-[1.06] hover:shadow-[0_4px_10px_rgba(22,32,47,.15)]',
        variant === 'ghost' && 'hover:shadow-[0_4px_10px_rgba(22,32,47,.15)]',
        pressed && 'translate-y-0.5 border-b-2',
        className,
    );
}

interface StaffButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, StyleOptions {
    loading?: boolean;
    icon?: ReactNode;
    loadingLabel?: string;
}

export function StaffButton({
    variant = 'primary',
    size = 'default',
    pressed = false,
    fullWidth = false,
    className,
    loading = false,
    disabled = false,
    icon,
    loadingLabel,
    onClick,
    children,
    ...props
}: StaffButtonProps) {
    return (
        <button
            {...props}
            type={props.type ?? 'button'}
            disabled={disabled}
            aria-busy={loading || undefined}
            onClick={(event) => {
                if (loading) {
                    event.preventDefault();
                    return;
                }
                onClick?.(event);
            }}
            className={staffButtonClasses({ variant, size, pressed, fullWidth, className })}
        >
            {loading ? (
                <span
                    aria-hidden="true"
                    className="h-[14px] w-[14px] animate-spin rounded-full border-[2.5px] border-current border-r-transparent"
                />
            ) : (
                icon
            )}
            {loading ? (loadingLabel ?? children) : children}
        </button>
    );
}

type StaffLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & StyleOptions & { icon?: ReactNode };

export function StaffLink({
    variant = 'primary',
    size = 'default',
    pressed = false,
    fullWidth = false,
    className,
    icon,
    children,
    ...props
}: StaffLinkProps) {
    return (
        <a {...props} className={staffButtonClasses({ variant, size, pressed, fullWidth, className })}>
            {icon}
            {children}
        </a>
    );
}

interface StaffIconButtonProps {
    label: string;
    children: ReactNode;
    variant?: StaffButtonVariant;
    onClick?: () => void;
    href?: string;
    disabled?: boolean;
    className?: string;
}

export function StaffIconButton({
    label,
    children,
    variant = 'secondary',
    onClick,
    href,
    disabled = false,
    className,
}: StaffIconButtonProps) {
    const classes = staffButtonClasses({ variant, className: cx('w-11 px-0', className) });

    if (href) {
        return (
            <a href={href} aria-label={label} className={classes}>
                {children}
            </a>
        );
    }

    return (
        <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className={classes}>
            {children}
        </button>
    );
}
