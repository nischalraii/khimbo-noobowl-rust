import { cx } from './classNames';
import { ChunkyButton, ChunkyLink } from './ChunkyButton';
import { OutlinedCard } from './OutlinedCard';

export interface CartItem {
    id: string;
    name: string;
    note?: string;
    amount: number;
    quantity: number;
}

interface CartPanelProps {
    orderType?: string;
    items?: CartItem[];
    subtotal?: number;
    discountLabel?: string;
    discountAmount?: number;
    total?: number;
    onDecrease?: (id: string) => void;
    onIncrease?: (id: string) => void;
    onEdit?: (id: string) => void;
    onCheckout?: () => void;
    checkoutHref?: string;
    footerNote?: string;
    emptyMessage?: string;
    className?: string;
}

export function CartPanel({
    orderType = 'TAKEAWAY',
    items = [],
    subtotal,
    discountLabel,
    discountAmount,
    total,
    onDecrease,
    onIncrease,
    onEdit,
    onCheckout,
    checkoutHref,
    footerNote = 'Pickup only. Pay by Fonepay QR at checkout.',
    emptyMessage = 'Your order is empty. Add something tasty!',
    className,
}: CartPanelProps) {
    return (
        <OutlinedCard as="aside" className={cx('shadow-[0_8px_0_#F2C9A0]', className)}>
            <div className="p-[22px]">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="m-0 text-[26px] font-black">Your order</h2>
                    <span className="rounded-full bg-[#DCE6F4] px-2.5 py-[3px] text-xs font-bold tracking-[0.5px] text-[#2F4A72]">
                        {orderType}
                    </span>
                </div>

                {items.length === 0 ? (
                    <p className="mt-4 mb-0 text-[15px] text-[#4A5568]">{emptyMessage}</p>
                ) : (
                    <div className="mt-3.5 flex flex-col">
                        {items.map((item) => (
                            <div key={item.id} className="border-b-2 border-dashed border-[#F2C9A0] py-3">
                                <div className="flex justify-between gap-2 text-[17px] font-black">
                                    <span>{item.name}</span>
                                    <span>Rs {item.amount}</span>
                                </div>
                                {item.note && <p className="font-hand mt-0.5 mb-0 text-lg text-blue">“{item.note}”</p>}
                                <div className="mt-2 flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <button
                                            type="button"
                                            aria-label={`One fewer ${item.name}`}
                                            onClick={() => onDecrease?.(item.id)}
                                            className="flex h-11 w-11 items-center justify-center rounded-full border-[2.5px] border-ink bg-white font-display text-lg font-black text-ink"
                                        >
                                            −
                                        </button>
                                        <span className="font-display font-black">{item.quantity}</span>
                                        <button
                                            type="button"
                                            aria-label={`One more ${item.name}`}
                                            onClick={() => onIncrease?.(item.id)}
                                            className="flex h-11 w-11 items-center justify-center rounded-full border-[2.5px] border-ink bg-white font-display text-lg font-black text-ink"
                                        >
                                            +
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => onEdit?.(item.id)}
                                        className="inline-flex min-h-11 items-center border-0 bg-transparent p-0 font-display text-sm font-bold text-ink"
                                    >
                                        Edit
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {(subtotal !== undefined || total !== undefined) && (
                    <div className="mt-3.5 flex flex-col gap-1.5 font-display text-base">
                        {subtotal !== undefined && (
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>Rs {subtotal}</span>
                            </div>
                        )}
                        {discountLabel && discountAmount !== undefined && (
                            <div className="flex justify-between font-bold text-[#1E6B43]">
                                <span>{discountLabel}</span>
                                <span>− Rs {discountAmount}</span>
                            </div>
                        )}
                        {total !== undefined && (
                            <div className="mt-1.5 flex justify-between text-2xl font-black">
                                <span>Total</span>
                                <span>Rs {total}</span>
                            </div>
                        )}
                    </div>
                )}

                {checkoutHref ? (
                    <ChunkyLink href={checkoutHref} className="mt-4 w-full">
                        Checkout
                    </ChunkyLink>
                ) : (
                    <ChunkyButton className="mt-4 w-full" onClick={onCheckout}>
                        Checkout
                    </ChunkyButton>
                )}

                {footerNote && <p className="mt-2.5 mb-0 text-center text-[13px] text-[#4A5568]">{footerNote}</p>}
            </div>
        </OutlinedCard>
    );
}
