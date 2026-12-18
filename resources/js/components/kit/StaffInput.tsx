import { useId, useState } from 'react';
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

import { cx } from './classNames';
import { KitIcon } from './icons';
import { StaffIconButton } from './StaffButton';

const fieldBase =
    'box-border min-h-11 w-full rounded-xl border-2 border-input-border bg-white px-3.5 font-sans text-[15px] font-normal text-ink placeholder:text-[#9CA3AF] focus:border-blue focus:shadow-[0_0_0_4px_#DCE6F4] focus:outline-none disabled:cursor-not-allowed disabled:border-[#E2DDD6] disabled:bg-[#F1EEEA] disabled:text-[#6B7280]';

const labelBase = 'mb-1.5 block font-sans text-sm font-semibold text-ink';

function describedBy(helper: string | undefined, error: string | undefined, helperId: string, errorId: string) {
    if (error) return errorId;
    if (helper) return helperId;
    return undefined;
}

interface StaffInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
    label?: string;
    helper?: string;
    error?: string;
    leadingIcon?: ReactNode;
    prefix?: string;
    togglePassword?: boolean;
    containerClassName?: string;
    inputClassName?: string;
}

export function StaffInput({
    label,
    helper,
    error,
    leadingIcon,
    prefix,
    togglePassword = false,
    containerClassName,
    inputClassName,
    id,
    type = 'text',
    disabled,
    ...props
}: StaffInputProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const helperId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const resolvedType = togglePassword && isPassword && showPassword ? 'text' : type;

    const input = (
        <input
            {...props}
            id={inputId}
            type={resolvedType}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(helper, error, helperId, errorId)}
            className={cx(
                fieldBase,
                error && 'border-danger bg-[#FFF8F7] focus:border-danger focus:shadow-[0_0_0_4px_#FDECEA]',
                leadingIcon ? 'pl-[42px]' : false,
                prefix && 'rounded-l-none',
                togglePassword && isPassword && 'pr-12',
                inputClassName,
            )}
        />
    );

    const control = prefix ? (
        <div className="flex">
            <span
                className={cx(
                    'flex shrink-0 items-center rounded-l-xl border-2 border-r-0 border-input-border bg-[#F6F8FB] px-3 font-sans text-[15px] font-semibold text-ink',
                    error && 'border-danger',
                    disabled && 'border-[#E2DDD6] bg-[#F1EEEA] text-[#6B7280]',
                )}
            >
                {prefix}
            </span>
            {input}
        </div>
    ) : leadingIcon ? (
        <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#4A5568]">
                {leadingIcon}
            </span>
            {input}
        </div>
    ) : togglePassword && isPassword ? (
        <div className="relative">
            {input}
            <div className="absolute top-0 right-0">
                <StaffIconButton
                    label={showPassword ? 'Hide password' : 'Show password'}
                    variant="ghost"
                    onClick={() => setShowPassword((current) => !current)}
                    className="h-11 w-11 text-[#4A5568]"
                >
                    <KitIcon name={showPassword ? 'eye-off' : 'eye'} size={20} />
                </StaffIconButton>
            </div>
        </div>
    ) : (
        input
    );

    return (
        <div className={cx('font-sans', containerClassName)}>
            {label && (
                <label htmlFor={inputId} className={cx(labelBase, disabled && 'text-[#6B7280]')}>
                    {label}
                </label>
            )}
            {control}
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

interface StaffTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    helper?: string;
    error?: string;
    showCount?: boolean;
    containerClassName?: string;
}

export function StaffTextarea({
    label,
    helper,
    error,
    showCount = false,
    containerClassName,
    id,
    maxLength = 140,
    value,
    className,
    disabled,
    ...props
}: StaffTextareaProps) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const helperId = `${textareaId}-helper`;
    const errorId = `${textareaId}-error`;
    const count = typeof value === 'string' ? value.length : 0;

    return (
        <div className={cx('font-sans', containerClassName)}>
            {label && (
                <label htmlFor={textareaId} className={cx(labelBase, disabled && 'text-[#6B7280]')}>
                    {label}
                </label>
            )}
            <textarea
                {...props}
                id={textareaId}
                value={value}
                maxLength={maxLength}
                disabled={disabled}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(helper, error, helperId, errorId)}
                className={cx(
                    fieldBase,
                    'min-h-[92px] resize-y py-3',
                    error && 'border-danger bg-[#FFF8F7] focus:border-danger focus:shadow-[0_0_0_4px_#FDECEA]',
                    className,
                )}
            />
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
            {showCount && (
                <p className="mt-2 mb-0 text-right font-sans text-[13px] leading-normal text-[#4A5568]">
                    {count} / {maxLength}
                </p>
            )}
        </div>
    );
}

interface StaffNumberStepperProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    suffix?: string;
    className?: string;
}

export function StaffNumberStepper({
    label,
    value,
    onChange,
    min = 0,
    max = 999,
    step = 1,
    suffix,
    className,
}: StaffNumberStepperProps) {
    const generatedId = useId();

    return (
        <div className={cx('font-sans', className)}>
            <label htmlFor={generatedId} className={labelBase}>
                {label}
            </label>
            <div className="flex items-center gap-2">
                <StaffIconButton
                    label="Decrease"
                    onClick={() => onChange(Math.max(min, value - step))}
                    disabled={value <= min}
                >
                    <KitIcon name="minus" size={18} />
                </StaffIconButton>
                <input
                    id={generatedId}
                    type="number"
                    inputMode="numeric"
                    value={value}
                    min={min}
                    max={max}
                    readOnly
                    aria-label={label}
                    className={cx(fieldBase, 'w-20 px-2 text-center')}
                />
                <StaffIconButton
                    label="Increase"
                    onClick={() => onChange(Math.min(max, value + step))}
                    disabled={value >= max}
                >
                    <KitIcon name="plus" size={18} />
                </StaffIconButton>
                {suffix && <span className="text-sm text-[#4A5568]">{suffix}</span>}
            </div>
        </div>
    );
}
