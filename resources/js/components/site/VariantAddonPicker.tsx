import { useId } from 'react';

import { ChunkyButton } from './ChunkyButton';
import { cx } from './classNames';
import { Tag, type DishTag } from './Tag';

export interface PickerVariant {
    id: string;
    name: string;
    price: number;
    soldOut?: boolean;
}

export interface PickerAddon {
    id: string;
    name: string;
    price: number;
    soldOut?: boolean;
}

interface VariantAddonPickerProps {
    dishName: string;
    description?: string;
    initials?: string;
    photo?: string;
    tag?: DishTag;
    variants: PickerVariant[];
    addons?: PickerAddon[];
    selectedVariantId?: string;
    onSelectVariant?: (id: string) => void;
    selectedAddonIds?: string[];
    onToggleAddon?: (id: string) => void;
    quantity?: number;
    onQuantityChange?: (quantity: number) => void;
    note?: string;
    onNoteChange?: (note: string) => void;
    total: number;
    onAdd?: () => void;
    onClose?: () => void;
    className?: string;
}

export function VariantAddonPicker({
    dishName,
    description,
    initials,
    photo,
    tag,
    variants,
    addons = [],
    selectedVariantId,
    onSelectVariant,
    selectedAddonIds = [],
    onToggleAddon,
    quantity = 1,
    onQuantityChange,
    note = '',
    onNoteChange,
    total,
    onAdd,
    onClose,
    className,
}: VariantAddonPickerProps) {
    const headingId = useId();
    const noteId = useId();

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            className={cx(
                'flex w-full max-w-[880px] flex-col overflow-hidden rounded-[28px] border-[3px] border-ink bg-white font-display font-medium text-ink shadow-[0_16px_0_rgba(22,32,47,0.35)] sm:flex-row',
                className,
            )}
        >
            <div className="relative flex min-h-36 flex-col items-center justify-center gap-3 border-b-[3px] border-ink bg-[#FFE2C2] p-5 sm:min-h-0 sm:flex-[0_0_340px] sm:border-r-[3px] sm:border-b-0">
                {tag && <Tag tag={tag} className="absolute top-4 left-4" />}
                {photo ? (
                    <img src={photo} alt={dishName} className="h-full w-full object-cover" />
                ) : (
                    <span className="text-5xl font-black text-[#8A3D00] sm:text-[72px]">
                        {initials ?? dishName.slice(0, 2)}
                    </span>
                )}
                {!photo && (
                    <span className="font-hand text-center text-lg text-[#8A3D00] sm:text-[22px]">
                        No photo yet: brand tile shows instead
                    </span>
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-[18px] p-5 sm:px-[30px] sm:py-7">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h1 id={headingId} className="m-0 text-[30px] font-black sm:text-[38px]">
                            {dishName}
                        </h1>
                        {description && <p className="mt-1 mb-0 text-sm text-[#4A5568] sm:text-base">{description}</p>}
                    </div>
                    <button
                        type="button"
                        aria-label="Close"
                        onClick={onClose}
                        className="box-border flex h-11 w-11 flex-none items-center justify-center rounded-full border-[3px] border-ink bg-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                    >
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
                    </button>
                </div>

                {variants.length > 0 && (
                    <fieldset className="m-0 border-0 p-0">
                        <legend className="mb-2.5 p-0 text-lg font-black">
                            Choose one{' '}
                            <Tag tag="bestseller" className="ml-1.5">
                                REQUIRED
                            </Tag>
                        </legend>
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                            {variants.map((variant) => {
                                const selected = variant.id === selectedVariantId;
                                return (
                                    <button
                                        key={variant.id}
                                        type="button"
                                        aria-pressed={selected}
                                        disabled={variant.soldOut}
                                        onClick={() => onSelectVariant?.(variant.id)}
                                        className={cx(
                                            'min-h-16 w-full rounded-[14px] border-[3px] px-2 py-2 font-display text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
                                            selected
                                                ? 'border-blue bg-blue text-white shadow-[0_5px_0_#2F4A72]'
                                                : 'border-ink bg-white',
                                            variant.soldOut &&
                                                'cursor-not-allowed border-[#E2DDD6] bg-[#F1EEEA] text-[#6B7280] shadow-none',
                                        )}
                                    >
                                        <b className={cx('block text-[17px]', variant.soldOut && 'line-through')}>
                                            {variant.name}
                                        </b>
                                        <span className="mt-0.5 block text-[15px]">
                                            {variant.soldOut ? 'Sold out' : `Rs ${variant.price}`}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>
                )}

                {addons.length > 0 && (
                    <fieldset className="m-0 border-0 p-0">
                        <legend className="mb-2.5 p-0 text-lg font-black">
                            Extras <span className="text-sm font-medium text-[#4A5568]">optional</span>
                        </legend>
                        <div className="flex flex-col gap-2.5">
                            {addons.map((addon) => {
                                const selected = selectedAddonIds.includes(addon.id);
                                return (
                                    <button
                                        key={addon.id}
                                        type="button"
                                        aria-pressed={selected}
                                        disabled={addon.soldOut}
                                        onClick={() => onToggleAddon?.(addon.id)}
                                        className={cx(
                                            'flex min-h-14 w-full items-center justify-between rounded-[14px] border-[3px] px-4 text-left font-display text-[17px] font-bold text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
                                            selected ? 'border-orange bg-[#FFF3E3]' : 'border-ink bg-white',
                                            addon.soldOut && 'cursor-not-allowed opacity-55',
                                        )}
                                    >
                                        <span className="flex items-center gap-3">
                                            <span
                                                className={cx(
                                                    'inline-flex h-[26px] w-[26px] box-border items-center justify-center rounded-lg border-[3px] border-ink font-black',
                                                    selected ? 'bg-orange' : 'bg-white',
                                                )}
                                            >
                                                {selected ? '✓' : ''}
                                            </span>
                                            {addon.name}
                                        </span>
                                        <span>+ Rs {addon.price}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>
                )}

                <div>
                    <label htmlFor={noteId} className="mb-2 block text-base font-bold">
                        Note for the kitchen <span className="font-medium text-[#4A5568]">optional</span>
                    </label>
                    <input
                        id={noteId}
                        value={note}
                        onChange={(event) => onNoteChange?.(event.target.value)}
                        placeholder="e.g. less spicy, no onion"
                        className="box-border min-h-[52px] w-full rounded-[14px] border-[3px] border-ink bg-white px-4 font-display text-base font-medium text-ink sm:min-h-[54px] sm:text-[17px]"
                    />
                </div>

                <div className="flex flex-col gap-3 border-t-2 border-dashed border-[#F2C9A0] pt-4 sm:flex-row sm:items-center sm:gap-3.5">
                    <div className="flex items-center gap-3.5">
                        <button
                            type="button"
                            aria-label="One fewer"
                            disabled={quantity <= 1}
                            onClick={() => onQuantityChange?.(Math.max(1, quantity - 1))}
                            className="flex h-12 w-12 flex-none items-center justify-center rounded-full border-[3px] border-ink bg-white font-display text-[22px] font-black text-ink disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            −
                        </button>
                        <span className="min-w-6 text-center text-2xl font-black">{quantity}</span>
                        <button
                            type="button"
                            aria-label="One more"
                            onClick={() => onQuantityChange?.(quantity + 1)}
                            className="flex h-12 w-12 flex-none items-center justify-center rounded-full border-[3px] border-ink bg-white font-display text-[22px] font-black text-ink"
                        >
                            +
                        </button>
                    </div>
                    <ChunkyButton className="flex-1" onClick={onAdd}>
                        Add to order · Rs {total}
                    </ChunkyButton>
                </div>
            </div>
        </div>
    );
}
