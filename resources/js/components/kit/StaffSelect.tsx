import { useEffect, useId, useRef } from 'react';
import type { ReactNode, SelectHTMLAttributes } from 'react';

import { cx } from './classNames';
import { KitIcon } from './icons';

interface StaffSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    helper?: string;
    error?: string;
    containerClassName?: string;
}

export function StaffSelect({
    label,
    helper,
    error,
    containerClassName,
    id,
    disabled,
    className,
    children,
    ...props
}: StaffSelectProps) {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const helperId = `${selectId}-helper`;
    const errorId = `${selectId}-error`;

    return (
        <div className={cx('font-sans', containerClassName)}>
            {label && (
                <label
                    htmlFor={selectId}
                    className={cx(
                        'mb-1.5 block font-sans text-sm font-semibold text-ink',
                        disabled && 'text-[#6B7280]',
                    )}
                >
                    {label}
                </label>
            )}
            <div className="relative">
                <select
                    {...props}
                    id={selectId}
                    disabled={disabled}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : helper ? helperId : undefined}
                    className={cx(
                        'box-border min-h-11 w-full appearance-none rounded-xl border-2 border-input-border bg-white px-3.5 pr-10 font-sans text-[15px] font-normal text-ink focus:border-blue focus:shadow-[0_0_0_4px_#DCE6F4] focus:outline-none disabled:cursor-not-allowed disabled:border-[#E2DDD6] disabled:bg-[#F1EEEA] disabled:text-[#6B7280]',
                        error && 'border-danger bg-[#FFF8F7] focus:border-danger focus:shadow-[0_0_0_4px_#FDECEA]',
                        className,
                    )}
                >
                    {children}
                </select>
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink">
                    <KitIcon name="chevron-down" size={20} />
                </span>
            </div>
            {error ? (
                <p id={errorId} className="mt-2 mb-0 text-[13px] leading-normal font-semibold text-[#9B1C1C]">
                    {error}
                </p>
            ) : (
                helper && (
                    <p id={helperId} className="mt-2 mb-0 text-[13px] leading-normal text-[#4A5568]">
                        {helper}
                    </p>
                )
            )}
        </div>
    );
}

export interface StaffDropdownOption {
    value: string;
    label: string;
    badge?: ReactNode;
    disabled?: boolean;
}

interface StaffDropdownProps {
    label?: string;
    value: string;
    options: StaffDropdownOption[];
    onChange: (value: string) => void;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    placeholder?: string;
    helper?: string;
    containerClassName?: string;
}

export function StaffDropdown({
    label,
    value,
    options,
    onChange,
    open,
    onOpenChange,
    placeholder = 'Select…',
    helper,
    containerClassName,
}: StaffDropdownProps) {
    const generatedId = useId();
    const listboxId = `${generatedId}-listbox`;
    const rootRef = useRef<HTMLDivElement>(null);
    const selected = options.find((option) => option.value === value);

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (event: PointerEvent) => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                onOpenChange(false);
            }
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open, onOpenChange]);

    return (
        <div ref={rootRef} className={cx('relative font-sans', containerClassName)}>
            {label && (
                <span id={`${generatedId}-label`} className="mb-1.5 block font-sans text-sm font-semibold text-ink">
                    {label}
                </span>
            )}
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-labelledby={label ? `${generatedId}-label ${generatedId}-value` : undefined}
                onClick={() => onOpenChange(!open)}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') onOpenChange(false);
                    if (event.key === 'ArrowDown' && !open) {
                        event.preventDefault();
                        onOpenChange(true);
                    }
                }}
                className={cx(
                    'box-border flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-2 border-input-border bg-white px-3.5 text-left font-sans text-[15px] font-normal text-ink focus:border-blue focus:shadow-[0_0_0_4px_#DCE6F4] focus:outline-none',
                    open && 'border-blue',
                )}
            >
                <span id={`${generatedId}-value`} className={cx(!selected && 'text-[#9CA3AF]')}>
                    {selected?.label ?? placeholder}
                </span>
                <KitIcon name="chevron-down" size={20} className="shrink-0" />
            </button>
            {open && (
                <div
                    id={listboxId}
                    role="listbox"
                    aria-labelledby={label ? `${generatedId}-label` : undefined}
                    className="absolute z-20 mt-1.5 w-full rounded-[18px] border-2 border-card-border bg-white p-1.5 font-sans shadow-[0_14px_30px_rgba(22,32,47,.18)]"
                >
                    {options.map((option) => {
                        const isSelected = option.value === value;
                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                aria-disabled={option.disabled || undefined}
                                disabled={option.disabled}
                                onClick={() => {
                                    if (option.disabled) return;
                                    onChange(option.value);
                                    onOpenChange(false);
                                }}
                                className={cx(
                                    'flex min-h-11 w-full items-center justify-between gap-2 rounded-[10px] border-0 bg-transparent px-3 py-2.5 text-left font-sans text-[15px] text-ink',
                                    !option.disabled && 'cursor-pointer hover:bg-cream',
                                    isSelected && 'bg-[#EEF3FA] font-semibold',
                                    option.disabled && 'cursor-not-allowed text-[#9CA3AF]',
                                )}
                            >
                                <span className="flex items-center gap-2">
                                    {option.label}
                                    {option.badge}
                                </span>
                                {isSelected && (
                                    <span className="text-blue">
                                        <KitIcon name="check" size={18} />
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
            {helper && <p className="mt-2 mb-0 text-[13px] leading-normal text-[#4A5568]">{helper}</p>}
        </div>
    );
}
