import { cx } from './classNames';
import { KitIcon } from './icons';
import { StaffBadge } from './StatusBadge';
import type { DishStatus } from './StatusBadge';
import { StaffButton } from './StaffButton';

export interface KitchenTicketItem {
    id: string;
    quantity: number;
    name: string;
    variant?: string;
    note?: string;
    status: DishStatus;
}

export type KitchenTicketVariant = 'dine_in' | 'takeaway' | 'cancelled';

interface KitchenTicketProps {
    orderNumber: string;
    tableLabel: string;
    variant?: KitchenTicketVariant;
    round?: string | number;
    age?: string;
    pickupAt?: string;
    items?: KitchenTicketItem[];
    cancelMessage?: string;
    onDishAction?: (itemId: string, action: 'preparing' | 'ready') => void;
    onClearCancelled?: () => void;
    className?: string;
}

export function KitchenTicket({
    orderNumber,
    tableLabel,
    variant = 'dine_in',
    round,
    age,
    pickupAt,
    items = [],
    cancelMessage,
    onDishAction,
    onClearCancelled,
    className,
}: KitchenTicketProps) {
    const isCancelled = variant === 'cancelled';
    const isTakeaway = variant === 'takeaway';

    const headerClass = isCancelled
        ? 'bg-danger text-white'
        : isTakeaway
          ? 'bg-orange text-ink'
          : 'bg-chalkboard text-[#F4F1EA]';

    return (
        <article
            className={cx(
                'overflow-hidden rounded-[18px] border-[3px] bg-white font-sans',
                isCancelled ? 'border-danger opacity-90' : 'border-ink',
                className,
            )}
        >
            <div className={cx('flex items-center justify-between gap-3 px-4 py-3', headerClass)}>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span
                        className={cx(
                            'font-display text-[30px] leading-none font-black',
                            isCancelled && 'line-through',
                        )}
                    >
                        #{orderNumber}
                    </span>
                    <span className="text-[18px] font-semibold">{tableLabel}</span>
                </div>
                {isCancelled ? (
                    <span className="inline-flex items-center rounded-full bg-white px-3 py-1.5 font-sans text-sm font-semibold whitespace-nowrap text-[#9B1C1C]">
                        WHOLE ORDER CANCELLED
                    </span>
                ) : isTakeaway ? (
                    pickupAt && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 font-sans text-sm font-semibold whitespace-nowrap text-white">
                            <KitIcon name="clock" size={14} />
                            Pickup {pickupAt}
                        </span>
                    )
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {round !== undefined && (
                            <StaffBadge tone="ink" className="bg-blue">
                                Round {round}
                            </StaffBadge>
                        )}
                        {age && (
                            <StaffBadge
                                tone="brown"
                                className="bg-[#F4F1EA] text-ink"
                                icon={<KitIcon name="clock" size={14} />}
                            >
                                {age}
                            </StaffBadge>
                        )}
                    </div>
                )}
            </div>

            {isCancelled ? (
                <div className="px-4 py-3.5 text-[15px] text-ink">
                    {cancelMessage ?? 'Stop cooking.'}
                    {onClearCancelled && (
                        <StaffButton variant="secondary" className="ml-2" onClick={onClearCancelled}>
                            Got it, clear
                        </StaffButton>
                    )}
                </div>
            ) : (
                <div className="px-4 pb-1.5">
                    {items.map((item) => {
                        const isRemoved = item.status === 'removed';
                        return (
                            <div
                                key={item.id}
                                className={cx(
                                    'flex items-center gap-3 border-b-2 border-dashed py-3 last:border-b-0',
                                    isRemoved ? '-mx-4 border-[#F1A9A0] bg-[#FDECEA] px-4' : 'border-card-border',
                                )}
                            >
                                <span
                                    className={cx(
                                        'font-display text-[26px] leading-none font-black',
                                        isRemoved && 'text-[#9B1C1C] line-through',
                                    )}
                                >
                                    {item.quantity}×
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p
                                        className={cx(
                                            'm-0 text-[20px] leading-tight font-semibold',
                                            isRemoved && 'text-[#9B1C1C] line-through',
                                        )}
                                    >
                                        {item.name}
                                    </p>
                                    {item.variant && (
                                        <p
                                            className={cx(
                                                'mt-0.5 mb-0 text-[14px] text-[#4A5568]',
                                                isRemoved && 'text-[#9B1C1C]',
                                            )}
                                        >
                                            {item.variant}
                                        </p>
                                    )}
                                    {item.note && (
                                        <p className="font-hand mt-1 mb-0 text-[22px] leading-tight text-[#C2600A]">
                                            “{item.note}”
                                        </p>
                                    )}
                                </div>
                                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                                    {isRemoved ? (
                                        <span className="inline-flex items-center rounded-full bg-danger px-3 py-2 font-sans text-sm font-semibold whitespace-nowrap text-white">
                                            CANCELLED · STOP
                                        </span>
                                    ) : item.status === 'new' ? (
                                        <StaffButton
                                            variant="blue"
                                            size="large"
                                            className="px-[18px] text-base"
                                            onClick={() => onDishAction?.(item.id, 'preparing')}
                                        >
                                            Preparing
                                        </StaffButton>
                                    ) : item.status === 'preparing' ? (
                                        <>
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3FA] px-2.5 py-1 font-sans text-xs font-semibold whitespace-nowrap text-[#2F4A72]">
                                                <KitIcon name="kitchen" size={14} strokeWidth={2.4} />
                                                Preparing
                                            </span>
                                            <StaffButton
                                                variant="success"
                                                size="large"
                                                className="px-[22px] text-base"
                                                onClick={() => onDishAction?.(item.id, 'ready')}
                                            >
                                                Ready
                                            </StaffButton>
                                        </>
                                    ) : item.status === 'ready' ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EC] px-3 py-2 font-sans text-sm font-semibold whitespace-nowrap text-[#1E6B43]">
                                            <KitIcon name="check" size={16} strokeWidth={2.4} />
                                            Ready
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1EEEA] px-2.5 py-1 font-sans text-xs font-semibold whitespace-nowrap text-[#374151]">
                                            <KitIcon name="check" size={14} strokeWidth={2.4} />
                                            Served
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </article>
    );
}
