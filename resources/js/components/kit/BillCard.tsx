import { cx } from './classNames';
import { formatRs } from './format';
import { KitIcon } from './icons';
import { StaffBadge } from './StatusBadge';
import { StaffButton } from './StaffButton';

export interface BillLine {
    id: string;
    quantity: number;
    name: string;
    detail?: string;
    badge?: string;
    amount: number;
}

export interface BillAdjustment {
    id: string;
    label: string;
    amount: number;
    tone?: 'success' | 'amber' | 'blue';
    onRemove?: () => void;
}

interface BillCardProps {
    title: string;
    meta?: string;
    lines: BillLine[];
    subtotal: number;
    adjustments?: BillAdjustment[];
    onlinePaid?: number;
    total: number;
    onMove?: () => void;
    onAddDiscount?: () => void;
    onSplit?: () => void;
    onTakePayment?: () => void;
    className?: string;
}

export function BillCard({
    title,
    meta,
    lines,
    subtotal,
    adjustments = [],
    onlinePaid,
    total,
    onMove,
    onAddDiscount,
    onSplit,
    onTakePayment,
    className,
}: BillCardProps) {
    const toneClass = {
        success: 'text-[#1E6B43]',
        amber: 'text-[#8A3D00]',
        blue: 'text-[#2F4A72]',
    };

    return (
        <div
            className={cx(
                'rounded-[18px] border-[3px] border-ink bg-white p-5 font-sans text-ink sm:p-[22px]',
                className,
            )}
        >
            <div className="flex items-center justify-between gap-3">
                <div>
                    <span className="font-display text-[34px] leading-tight font-black">{title}</span>
                    {meta && <p className="mt-0.5 mb-0 text-[13px] text-[#4A5568]">{meta}</p>}
                </div>
                {onMove && (
                    <StaffButton variant="secondary" icon={<KitIcon name="split" size={18} />} onClick={onMove}>
                        Move
                    </StaffButton>
                )}
            </div>

            <div className="mt-3">
                {lines.map((line) => (
                    <div
                        key={line.id}
                        className="flex justify-between gap-2.5 border-b border-[#F1EEEA] py-2.5 text-[15px]"
                    >
                        <span>
                            <b>{line.quantity} ×</b> {line.name}
                            {line.detail && <span className="text-[#4A5568]"> · {line.detail}</span>}
                            {line.badge && (
                                <StaffBadge tone="orange" className="ml-1.5">
                                    {line.badge}
                                </StaffBadge>
                            )}
                        </span>
                        <span className="shrink-0 font-semibold">{formatRs(line.amount)}</span>
                    </div>
                ))}
            </div>

            <div className="mt-3 flex flex-col gap-2 text-[15px]">
                <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatRs(subtotal)}</span>
                </div>
                {adjustments.map((adjustment) => (
                    <div
                        key={adjustment.id}
                        className={cx('flex justify-between gap-2', toneClass[adjustment.tone ?? 'success'])}
                    >
                        <span>{adjustment.label}</span>
                        <span className="inline-flex shrink-0 items-center gap-1">
                            − {formatRs(adjustment.amount)}
                            {adjustment.onRemove && (
                                <button
                                    type="button"
                                    aria-label="Remove discount"
                                    onClick={adjustment.onRemove}
                                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-current hover:bg-[#EEF3FA] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue"
                                >
                                    <KitIcon name="x" size={14} />
                                </button>
                            )}
                        </span>
                    </div>
                ))}
                {onlinePaid !== undefined && (
                    <div className="flex justify-between text-[#2F4A72]">
                        <span>Already paid online (Fonepay)</span>
                        <span>− {formatRs(onlinePaid)}</span>
                    </div>
                )}
                <div className="flex items-baseline justify-between border-t-2 border-dashed border-card-border pt-2.5">
                    <span className="text-[18px] font-semibold">To collect</span>
                    <span className="font-display text-[44px] leading-none font-black">{formatRs(total)}</span>
                </div>
            </div>

            {(onAddDiscount || onSplit) && (
                <div className="mt-3.5 grid grid-cols-2 gap-2">
                    {onAddDiscount && (
                        <StaffButton
                            variant="secondary"
                            icon={<KitIcon name="discount" size={18} />}
                            onClick={onAddDiscount}
                        >
                            Add discount
                        </StaffButton>
                    )}
                    {onSplit && (
                        <StaffButton variant="secondary" icon={<KitIcon name="split" size={18} />} onClick={onSplit}>
                            Split bill
                        </StaffButton>
                    )}
                </div>
            )}
            {onTakePayment && (
                <StaffButton size="large" fullWidth className="mt-2" onClick={onTakePayment}>
                    Take payment · {formatRs(total)}
                </StaffButton>
            )}
        </div>
    );
}
