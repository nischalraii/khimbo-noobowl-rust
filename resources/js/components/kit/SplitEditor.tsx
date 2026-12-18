import { useId } from 'react';

import { cx } from './classNames';
import { formatRs } from './format';
import { KitIcon } from './icons';
import { StaffBadge } from './StatusBadge';
import { StaffButton, StaffIconButton } from './StaffButton';
import { StaffInput } from './StaffInput';

export type SplitMode = 'dish' | 'equal' | 'custom';

export interface SplitPart {
    id: string;
    label: string;
    status: 'paid' | 'unpaid';
    statusLabel: string;
    items: string[];
    amount: number;
    onTakePayment?: () => void;
}

export interface UnassignedSplitItem {
    id: string;
    label: string;
    amount: number;
    checked: boolean;
    onCheckedChange?: (checked: boolean) => void;
}

export interface SplitShare {
    label: string;
    amount: number;
}

export interface CustomSplitPart {
    id: string;
    label: string;
    value: string;
    highlighted?: boolean;
    onChange?: (value: string) => void;
}

interface SplitEditorProps {
    title?: string;
    mode: SplitMode;
    onModeChange?: (mode: SplitMode) => void;
    parts?: SplitPart[];
    unassigned?: UnassignedSplitItem[];
    onNewPartFromTicked?: () => void;
    people?: number;
    onPeopleChange?: (people: number) => void;
    shares?: SplitShare[];
    customParts?: CustomSplitPart[];
    onAddCustomPart?: () => void;
    leftToAssign?: number;
    className?: string;
}

const modes: Array<{ value: SplitMode; label: string }> = [
    { value: 'dish', label: 'By dish' },
    { value: 'equal', label: 'Equally' },
    { value: 'custom', label: 'Custom' },
];

export function SplitEditor({
    title,
    mode,
    onModeChange,
    parts = [],
    unassigned = [],
    onNewPartFromTicked,
    people = 3,
    onPeopleChange,
    shares = [],
    customParts = [],
    onAddCustomPart,
    leftToAssign,
    className,
}: SplitEditorProps) {
    const listboxId = useId();

    return (
        <div
            className={cx(
                'rounded-[18px] border-[3px] border-ink bg-white p-5 font-sans text-ink sm:p-[22px]',
                className,
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                {title && <h3 className="m-0 text-xl font-semibold">{title}</h3>}
                <div role="tablist" aria-label="Split mode" className="flex gap-0.5 rounded-xl bg-[#F1EEEA] p-[3px]">
                    {modes.map((option) => {
                        const isSelected = option.value === mode;
                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => onModeChange?.(option.value)}
                                className={cx(
                                    'min-h-11 cursor-pointer rounded-[10px] border-0 bg-transparent px-3.5 font-sans text-[15px] font-semibold whitespace-nowrap text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue',
                                    isSelected && 'bg-white shadow-[0_1px_3px_rgba(0,0,0,.1)]',
                                )}
                            >
                                {option.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {mode === 'dish' && (
                <div className="mt-[18px] grid gap-4 md:grid-cols-3">
                    {parts.map((part) => {
                        const isPaid = part.status === 'paid';
                        return (
                            <div
                                key={part.id}
                                className={cx(
                                    'rounded-2xl border-2 p-3.5',
                                    isPaid ? 'border-blue bg-[#EEF3FA]' : 'border-orange bg-[#FFF3E3]',
                                )}
                            >
                                <div className="flex justify-between gap-2">
                                    <b>{part.label}</b>
                                    <StaffBadge tone={isPaid ? 'success' : 'danger'}>{part.statusLabel}</StaffBadge>
                                </div>
                                <p className="mt-2 mb-0 text-sm leading-[1.8]">
                                    {part.items.map((item, index) => (
                                        <span key={`${part.id}-${index}`}>
                                            {item}
                                            {index < part.items.length - 1 && <br />}
                                        </span>
                                    ))}
                                </p>
                                <p className="font-display mt-1.5 mb-0 text-[26px] leading-none font-black">
                                    {formatRs(part.amount)}
                                </p>
                                {!isPaid && part.onTakePayment && (
                                    <StaffButton fullWidth className="mt-2" onClick={part.onTakePayment}>
                                        Take payment
                                    </StaffButton>
                                )}
                            </div>
                        );
                    })}

                    {unassigned.length > 0 && (
                        <div className="rounded-2xl border-2 border-dashed border-input-border p-3.5">
                            <b>Not assigned yet</b>
                            {unassigned.map((item) => (
                                <label
                                    key={item.id}
                                    className="mt-2 flex min-h-11 cursor-pointer items-center gap-2.5 text-sm"
                                >
                                    <input
                                        type="checkbox"
                                        checked={item.checked}
                                        onChange={(event) => item.onCheckedChange?.(event.target.checked)}
                                        className="m-0 h-5 w-5 accent-blue"
                                    />
                                    {item.label} · {formatRs(item.amount)}
                                </label>
                            ))}
                            {onNewPartFromTicked && (
                                <StaffButton
                                    variant="secondary"
                                    fullWidth
                                    className="mt-3"
                                    icon={<KitIcon name="plus" size={18} />}
                                    onClick={onNewPartFromTicked}
                                >
                                    New part from ticked
                                </StaffButton>
                            )}
                        </div>
                    )}
                </div>
            )}

            {mode === 'equal' && (
                <div className="mt-[18px] flex flex-wrap items-center gap-6">
                    <div>
                        <p className="mb-1.5 block font-sans text-sm font-semibold text-ink">Number of people</p>
                        <div className="flex items-center gap-2">
                            <StaffIconButton
                                label="Fewer people"
                                onClick={() => onPeopleChange?.(Math.max(1, people - 1))}
                                disabled={people <= 1}
                            >
                                <KitIcon name="minus" size={18} />
                            </StaffIconButton>
                            <span className="font-display w-10 text-center text-[28px] font-black">{people}</span>
                            <StaffIconButton label="More people" onClick={() => onPeopleChange?.(people + 1)}>
                                <KitIcon name="plus" size={18} />
                            </StaffIconButton>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {shares.map((share) => (
                            <div
                                key={share.label}
                                className="rounded-[14px] border-2 border-card-border bg-white px-4 py-3"
                            >
                                <b>{share.label}</b>
                                <p className="font-display m-0 text-2xl font-black">{formatRs(share.amount)}</p>
                            </div>
                        ))}
                    </div>
                    <p className="w-full text-[13px] leading-normal text-[#4A5568]">
                        Odd rupees go to the last part. Each part then picks its own payment method.
                    </p>
                </div>
            )}

            {mode === 'custom' && (
                <div className="mt-[18px] flex flex-wrap items-end gap-3.5">
                    {customParts.map((part) => (
                        <StaffInput
                            key={part.id}
                            id={`${listboxId}-${part.id}`}
                            label={part.label}
                            value={part.value}
                            inputMode="numeric"
                            onChange={(event) => part.onChange?.(event.target.value)}
                            containerClassName="w-[140px]"
                            inputClassName={cx(part.highlighted && 'border-orange')}
                        />
                    ))}
                    {onAddCustomPart && (
                        <StaffButton
                            variant="secondary"
                            icon={<KitIcon name="plus" size={18} />}
                            onClick={onAddCustomPart}
                        >
                            Add part
                        </StaffButton>
                    )}
                    {leftToAssign !== undefined && (
                        <div className="rounded-xl bg-[#FFF3E3] px-3.5 py-2.5 font-semibold text-[#8A3D00]">
                            {formatRs(leftToAssign)} left to assign
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
