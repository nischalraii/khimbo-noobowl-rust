import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

import { cx } from './classNames';

type ButtonVariant = 'primary' | 'secondary' | 'dark';
type ButtonSize = 'default' | 'small';

interface StyleOptions {
    variant?: ButtonVariant;
    size?: ButtonSize;
    pressed?: boolean;
    className?: string;
}

function chunkyButtonClasses({ variant = 'primary', size = 'default', pressed = false, className }: StyleOptions) {
    const isSmall = size === 'small';
    const isSolid = variant !== 'secondary';

    return cx(
        'box-border inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-[26px] font-display text-lg no-underline',
        'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-[3px] focus-visible:ring-offset-cream',
        isSmall ? 'min-h-11 px-[18px] text-base' : 'min-h-14',
        variant === 'primary' &&
            'border-orange-edge bg-orange font-black text-ink active:translate-y-[3px] active:border-b-[3px]',
        variant === 'primary' && (isSmall ? 'border-b-4' : 'border-b-[6px]'),
        variant === 'primary' &&
            'disabled:translate-y-0 disabled:cursor-not-allowed disabled:border-b-[#D9D3CC] disabled:bg-[#F1EEEA] disabled:text-[#8A8A8A]',
        variant === 'secondary' && 'border-[3px] border-ink bg-white font-bold text-ink',
        variant === 'dark' &&
            'border-[#0B1220] bg-ink font-black text-white active:translate-y-[3px] active:border-b-[3px]',
        variant === 'dark' && (isSmall ? 'border-b-4' : 'border-b-[6px]'),
        isSolid && pressed && 'translate-y-[3px] border-b-[3px]',
        isSmall && variant === 'primary' && pressed && 'border-b-[3px]',
        className,
    );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, StyleOptions {
    loading?: boolean;
}

export function ChunkyButton({
    variant = 'primary',
    size = 'default',
    pressed = false,
    className,
    loading = false,
    disabled = false,
    onClick,
    children,
    ...props
}: ButtonProps) {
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
            className={chunkyButtonClasses({ variant, size, pressed, className })}
        >
            {loading && (
                <span
                    aria-hidden="true"
                    className="h-[18px] w-[18px] animate-spin rounded-full border-[3px] border-ink border-r-transparent"
                />
            )}
            {children}
        </button>
    );
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & StyleOptions;

export function ChunkyLink({
    variant = 'primary',
    size = 'default',
    pressed = false,
    className,
    children,
    ...props
}: LinkProps) {
    return (
        <a {...props} className={chunkyButtonClasses({ variant, size, pressed, className })}>
            {children}
        </a>
    );
}

interface IconButtonProps {
    icon: 'add' | 'close';
    label: string;
    href?: string;
    onClick?: () => void;
    className?: string;
}

export function ChunkyIconButton({ icon, label, href, onClick, className }: IconButtonProps) {
    const isAdd = icon === 'add';
    const classes = cx(
        'box-border inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-[3px] focus-visible:ring-offset-cream',
        isAdd
            ? 'h-12 w-12 rounded-[14px] border-b-4 border-orange-edge bg-orange'
            : 'h-11 w-11 rounded-full border-[3px] border-ink bg-white',
        className,
    );

    const iconMarkup = isAdd ? (
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#16202F"
            strokeWidth="3"
            strokeLinecap="round"
            aria-hidden="true"
        >
            <path d="M12 5v14M5 12h14" />
        </svg>
    ) : (
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#16202F"
            strokeWidth="3.5"
            strokeLinecap="round"
            aria-hidden="true"
        >
            <path d="M6 6l12 12M18 6 6 18" />
        </svg>
    );

    if (href) {
        return (
            <a href={href} aria-label={label} className={classes}>
                {iconMarkup}
            </a>
        );
    }

    return (
        <button type="button" aria-label={label} onClick={onClick} className={classes}>
            {iconMarkup}
        </button>
    );
}
