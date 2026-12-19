import { useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';

import { AdminLayout } from '../../components/AdminLayout';
import {
    KitIcon,
    StaffButton,
    StaffIconButton,
    StaffInput,
    StaffLink,
    StaffSelect,
    StaffSwitch,
    StaffTextarea,
    staffButtonClasses,
} from '../../components/kit';

interface CategoryOption {
    id: number;
    name: string;
    hidden: boolean;
}

interface AddonOption {
    id: number;
    name: string;
    price: number;
    offered: boolean;
}

interface VariantData {
    id: number;
    name: string;
    price: number;
    description: string | null;
    photoUrl: string | null;
    soldOut: boolean;
    position: number;
}

interface DishData {
    id: number;
    name: string;
    categoryId: number;
    basePrice: number;
    description: string | null;
    photoUrl: string | null;
    tags: string[];
    soldOut: boolean;
    hidden: boolean;
    perVariantPhoto: boolean;
    perVariantDescription: boolean;
    variants: VariantData[];
}

interface DishEditorProps {
    categories: CategoryOption[];
    addons: AddonOption[];
    dish: DishData | null;
}

interface VariantForm {
    id: number | null;
    name: string;
    price: string;
    description: string;
    photo: File | null;
    remove_photo: boolean;
    sold_out: boolean;
}

interface AddonForm {
    id: number | null;
    name: string;
    price: string;
    offered: boolean;
}

interface DishForm {
    name: string;
    category_id: number;
    base_price: string;
    description: string;
    photo: File | null;
    remove_photo: boolean;
    tags: string[];
    sold_out: boolean;
    hidden: boolean;
    per_variant_photo: boolean;
    per_variant_description: boolean;
    variants: VariantForm[];
    addons: AddonForm[];
}

const TAG_OPTIONS = [
    { value: 'veg', label: 'Veg' },
    { value: 'non-veg', label: 'Non-veg' },
    { value: 'new', label: 'New' },
    { value: 'bestseller', label: 'Bestseller' },
];

function blankVariant(): VariantForm {
    return {
        id: null,
        name: '',
        price: '',
        description: '',
        photo: null,
        remove_photo: false,
        sold_out: false,
    };
}

interface PhotoFieldProps {
    label: string;
    currentUrl: string | null;
    file: File | null;
    removed: boolean;
    error?: string;
    compact?: boolean;
    onFile: (file: File | null) => void;
    onRemoveChange: (removed: boolean) => void;
}

function PhotoField({
    label,
    currentUrl,
    file,
    removed,
    error,
    compact = false,
    onFile,
    onRemoveChange,
}: PhotoFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!file) {
            setPreviewUrl(null);
            if (inputRef.current) {
                inputRef.current.value = '';
            }
            return;
        }

        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const src = file ? previewUrl : removed ? null : currentUrl;

    return (
        <div className="font-sans">
            <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
            <div className="flex items-start gap-3">
                <div
                    className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-card-border bg-[#FFE2C2] text-[10px] text-ink ${
                        compact ? 'h-11 w-11' : 'h-[72px] w-[72px]'
                    }`}
                >
                    {src ? (
                        <img src={src} alt="" className="h-full w-full object-cover" />
                    ) : (
                        <span aria-hidden="true">{compact ? 'Photo' : 'No photo'}</span>
                    )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                    <label
                        className={staffButtonClasses({
                            variant: 'secondary',
                            className: 'cursor-pointer',
                        })}
                    >
                        <KitIcon name="download" size={16} className="rotate-180" />
                        Choose photo
                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/gif,image/bmp,image/webp"
                            className="sr-only"
                            onChange={(event) => {
                                const next = event.target.files?.[0] ?? null;
                                onFile(next);
                                if (next) {
                                    onRemoveChange(false);
                                }
                            }}
                        />
                    </label>
                    {!compact && (
                        <span className="text-[12px] text-[#4A5568]">
                            JPEG, PNG, GIF, BMP or WebP up to 5 MB. Saved as WebP.
                        </span>
                    )}
                    {src && (
                        <button
                            type="button"
                            onClick={() => {
                                onFile(null);
                                onRemoveChange(true);
                            }}
                            className="inline-flex min-h-11 cursor-pointer items-center border-0 bg-transparent px-1 text-[13px] font-semibold text-[#9B1C1C] hover:underline focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:outline-none"
                        >
                            Remove photo
                        </button>
                    )}
                    {error && (
                        <p role="alert" className="m-0 text-[13px] font-semibold text-[#9B1C1C]">
                            {error}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function AdminDishEditor({ categories, addons, dish }: DishEditorProps) {
    const [pricingMode, setPricingMode] = useState<'single' | 'variants'>(
        dish && dish.variants.length > 0 ? 'variants' : 'single',
    );

    const form = useForm<DishForm>({
        name: dish?.name ?? '',
        category_id: dish?.categoryId ?? categories[0]?.id ?? 0,
        base_price: String(dish?.basePrice ?? ''),
        description: dish?.description ?? '',
        photo: null,
        remove_photo: false,
        tags: dish?.tags ?? [],
        sold_out: dish?.soldOut ?? false,
        hidden: dish?.hidden ?? false,
        per_variant_photo: dish?.perVariantPhoto ?? false,
        per_variant_description: dish?.perVariantDescription ?? false,
        variants: (dish?.variants ?? []).map((variant) => ({
            id: variant.id,
            name: variant.name,
            price: String(variant.price),
            description: variant.description ?? '',
            photo: null,
            remove_photo: false,
            sold_out: variant.soldOut,
        })),
        addons: addons.map((addon) => ({
            id: addon.id,
            name: addon.name,
            price: String(addon.price),
            offered: addon.offered,
        })),
    });

    const fieldError = (key: string) => (form.errors as Record<string, string | undefined>)[key];

    function existingVariantPhoto(id: number | null): string | null {
        if (id === null) {
            return null;
        }
        return dish?.variants.find((variant) => variant.id === id)?.photoUrl ?? null;
    }

    function updateVariant(index: number, patch: Partial<VariantForm>) {
        form.setData(
            'variants',
            form.data.variants.map((variant, variantIndex) =>
                variantIndex === index ? { ...variant, ...patch } : variant,
            ),
        );
    }

    function addVariant() {
        form.setData('variants', [...form.data.variants, blankVariant()]);
    }

    function removeVariant(index: number) {
        const next = form.data.variants.filter((_, variantIndex) => variantIndex !== index);
        form.setData('variants', next);
        if (next.length === 0) {
            setPricingMode('single');
        }
    }

    function moveVariant(index: number, offset: number) {
        const target = index + offset;
        if (target < 0 || target >= form.data.variants.length) {
            return;
        }

        const next = [...form.data.variants];
        const [moved] = next.splice(index, 1);
        next.splice(target, 0, moved);
        form.setData('variants', next);
    }

    function handleVariantKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            moveVariant(index, -1);
        }
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            moveVariant(index, 1);
        }
    }

    function switchPricingMode(mode: 'single' | 'variants') {
        setPricingMode(mode);
        if (mode === 'variants' && form.data.variants.length === 0) {
            addVariant();
        }
    }

    function updateAddon(index: number, patch: Partial<AddonForm>) {
        form.setData(
            'addons',
            form.data.addons.map((addon, addonIndex) => (addonIndex === index ? { ...addon, ...patch } : addon)),
        );
    }

    function addAddon() {
        form.setData('addons', [...form.data.addons, { id: null, name: '', price: '', offered: true }]);
    }

    function removeAddon(index: number) {
        form.setData(
            'addons',
            form.data.addons.filter((_, addonIndex) => addonIndex !== index),
        );
    }

    function toggleTag(tag: string) {
        const current = form.data.tags;
        if (current.includes(tag)) {
            form.setData(
                'tags',
                current.filter((item) => item !== tag),
            );
            return;
        }

        if (tag === 'veg') {
            form.setData('tags', [...current.filter((item) => item !== 'non-veg'), tag]);
        } else if (tag === 'non-veg') {
            form.setData('tags', [...current.filter((item) => item !== 'veg'), tag]);
        } else {
            form.setData('tags', [...current, tag]);
        }
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.transform((data) => {
            const variants =
                pricingMode === 'variants'
                    ? data.variants.map((variant) => ({
                          ...variant,
                          price: variant.price === '' ? '0' : variant.price,
                      }))
                    : [];
            const prices = variants
                .map((variant) => Number(variant.price))
                .filter((price) => Number.isFinite(price) && price > 0);
            const basePrice =
                pricingMode === 'variants'
                    ? String(prices.length > 0 ? Math.min(...prices) : 1)
                    : data.base_price === ''
                      ? '0'
                      : data.base_price;

            return {
                ...data,
                base_price: basePrice,
                variants,
                addons: data.addons.map((addon) => ({
                    ...addon,
                    price: addon.price === '' ? '0' : addon.price,
                })),
            };
        });

        const url = dish ? `/admin/menu/${dish.id}` : '/admin/menu';
        form.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                window.location.reload();
            },
        });
    }

    const segmentButtonClass = (active: boolean) =>
        `min-h-11 cursor-pointer rounded-lg border-0 px-3 font-sans text-[13px] font-semibold focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:outline-none ${
            active ? 'bg-white text-ink shadow-[0_1px_3px_rgba(0,0,0,.1)]' : 'bg-transparent text-[#4A5568]'
        }`;

    return (
        <AdminLayout title={dish ? `Edit dish · ${dish.name}` : 'New dish'}>
            <form onSubmit={submit} noValidate className="rounded-[18px] border-[3px] border-ink bg-white p-4 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="m-0 text-[13px] text-[#4A5568]">
                            <a href="/admin/menu" className="text-blue underline-offset-2 hover:underline">
                                Menu
                            </a>{' '}
                            › {dish ? 'Edit dish' : 'New dish'}
                        </p>
                        <h2 className="mt-0.5 mb-0 font-display text-[28px] leading-tight font-black md:text-[32px]">
                            {dish ? `Edit dish · ${dish.name}` : 'New dish'}
                        </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <StaffLink href="/admin/menu" variant="secondary">
                            Cancel
                        </StaffLink>
                        <StaffButton
                            type="submit"
                            loading={form.processing}
                            loadingLabel="Saving…"
                            disabled={categories.length === 0}
                        >
                            Save dish
                        </StaffButton>
                    </div>
                </div>

                {categories.length === 0 && (
                    <p role="alert" className="mt-4 mb-0 rounded-xl bg-[#FDECEA] p-3 text-sm text-[#9B1C1C]">
                        Add a category before creating a dish.{' '}
                        <a href="/admin/menu/categories" className="font-semibold underline">
                            Go to categories
                        </a>
                    </p>
                )}

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <StaffInput
                        id="dish-name"
                        name="name"
                        label="Dish name"
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        error={fieldError('name')}
                        maxLength={120}
                        required
                    />
                    <StaffSelect
                        id="dish-category"
                        name="category_id"
                        label="Category"
                        value={String(form.data.category_id)}
                        onChange={(event) => form.setData('category_id', Number(event.target.value))}
                        error={fieldError('category_id')}
                    >
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                                {category.hidden ? ' (hidden)' : ''}
                            </option>
                        ))}
                    </StaffSelect>

                    {!form.data.per_variant_description && (
                        <div className="md:col-span-2">
                            <StaffTextarea
                                id="dish-description"
                                name="description"
                                label="Short description"
                                helper="Optional — shared by every option."
                                value={form.data.description}
                                onChange={(event) => form.setData('description', event.target.value)}
                                error={fieldError('description')}
                                maxLength={500}
                                showCount
                            />
                        </div>
                    )}

                    {!form.data.per_variant_photo && (
                        <div className="md:col-span-2">
                            <PhotoField
                                label="Dish photo"
                                currentUrl={dish?.photoUrl ?? null}
                                file={form.data.photo}
                                removed={form.data.remove_photo}
                                error={fieldError('photo')}
                                onFile={(file) => form.setData('photo', file)}
                                onRemoveChange={(removed) => form.setData('remove_photo', removed)}
                            />
                        </div>
                    )}
                </div>

                <div className="mt-5">
                    <p className="mt-0 mb-2 text-[13px] font-semibold tracking-[1px] text-blue uppercase">Price</p>
                    <div role="group" aria-label="Pricing mode" className="inline-flex rounded-xl bg-[#F1EEEA] p-1">
                        <button
                            type="button"
                            aria-pressed={pricingMode === 'single'}
                            onClick={() => switchPricingMode('single')}
                            className={segmentButtonClass(pricingMode === 'single')}
                        >
                            One price
                        </button>
                        <button
                            type="button"
                            aria-pressed={pricingMode === 'variants'}
                            onClick={() => switchPricingMode('variants')}
                            className={segmentButtonClass(pricingMode === 'variants')}
                        >
                            Options with own prices
                        </button>
                    </div>

                    {pricingMode === 'single' ? (
                        <div className="mt-3 max-w-[220px]">
                            <StaffInput
                                id="dish-base-price"
                                name="base_price"
                                label="Price"
                                type="number"
                                min={1}
                                step={1}
                                inputMode="numeric"
                                prefix="Rs"
                                value={form.data.base_price}
                                onChange={(event) => form.setData('base_price', event.target.value)}
                                error={fieldError('base_price')}
                                required
                            />
                        </div>
                    ) : (
                        <div className="mt-3">
                            {form.data.variants.map((variant, index) => (
                                <div
                                    key={variant.id ?? `new-${index}`}
                                    className="flex flex-col gap-2 border-b border-[#F1EEEA] py-3 last:border-b-0"
                                >
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            draggable
                                            aria-label={`Reorder ${variant.name || 'option'}. Use arrow keys to move.`}
                                            onDragStart={(event) => {
                                                event.dataTransfer.effectAllowed = 'move';
                                                event.dataTransfer.setData('text/plain', String(index));
                                            }}
                                            onDragOver={(event) => event.preventDefault()}
                                            onDrop={(event) => {
                                                event.preventDefault();
                                                const source = Number(event.dataTransfer.getData('text/plain'));
                                                if (Number.isInteger(source) && source >= 0 && source !== index) {
                                                    const next = [...form.data.variants];
                                                    const [moved] = next.splice(source, 1);
                                                    next.splice(index, 0, moved);
                                                    form.setData('variants', next);
                                                }
                                            }}
                                            onKeyDown={(event) => handleVariantKey(event, index)}
                                            className="inline-flex h-11 w-11 shrink-0 cursor-grab items-center justify-center rounded-xl border-0 bg-transparent text-[#9CA3AF] hover:bg-cream focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:outline-none active:cursor-grabbing"
                                        >
                                            <KitIcon name="drag" size={18} />
                                        </button>
                                        <StaffInput
                                            aria-label="Option name"
                                            value={variant.name}
                                            onChange={(event) => updateVariant(index, { name: event.target.value })}
                                            error={fieldError(`variants.${index}.name`)}
                                            placeholder="Option name"
                                            maxLength={80}
                                            containerClassName="min-w-[160px] flex-1"
                                        />
                                        <StaffInput
                                            aria-label="Option price"
                                            type="number"
                                            min={1}
                                            step={1}
                                            inputMode="numeric"
                                            prefix="Rs"
                                            value={variant.price}
                                            onChange={(event) => updateVariant(index, { price: event.target.value })}
                                            error={fieldError(`variants.${index}.price`)}
                                            containerClassName="w-[140px]"
                                        />
                                        <span className="flex items-center gap-1.5 text-[12px] text-[#4A5568]">
                                            Sold out
                                            <StaffSwitch
                                                checked={variant.sold_out}
                                                onChange={(checked) => updateVariant(index, { sold_out: checked })}
                                                label={`${variant.name || 'Option'} sold out`}
                                                tone="danger"
                                                size="compact"
                                            />
                                        </span>
                                        <StaffIconButton
                                            label="Delete option"
                                            variant="ghost"
                                            onClick={() => removeVariant(index)}
                                        >
                                            <KitIcon name="trash" size={18} className="text-[#B42318]" />
                                        </StaffIconButton>
                                    </div>

                                    {form.data.per_variant_description && (
                                        <StaffInput
                                            aria-label={`${variant.name || 'Option'} description`}
                                            value={variant.description}
                                            onChange={(event) =>
                                                updateVariant(index, { description: event.target.value })
                                            }
                                            error={fieldError(`variants.${index}.description`)}
                                            placeholder="Option description (optional)"
                                            maxLength={500}
                                            containerClassName="sm:pl-[52px]"
                                        />
                                    )}

                                    {form.data.per_variant_photo && (
                                        <div className="sm:pl-[52px]">
                                            <PhotoField
                                                label="Option photo"
                                                currentUrl={existingVariantPhoto(variant.id)}
                                                file={variant.photo}
                                                removed={variant.remove_photo}
                                                error={fieldError(`variants.${index}.photo`)}
                                                compact
                                                onFile={(file) => updateVariant(index, { photo: file })}
                                                onRemoveChange={(removed) =>
                                                    updateVariant(index, { remove_photo: removed })
                                                }
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}

                            <StaffButton
                                variant="secondary"
                                icon={<KitIcon name="plus" size={18} />}
                                onClick={addVariant}
                                className="mt-2"
                            >
                                Add option
                            </StaffButton>
                        </div>
                    )}
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border-2 border-card-border p-3">
                        <span className="text-sm">
                            <b className="block">Photo</b>
                            <span className="text-[#4A5568]">One for all options or one each</span>
                        </span>
                        <div role="group" aria-label="Photo mode" className="inline-flex rounded-xl bg-[#F1EEEA] p-1">
                            <button
                                type="button"
                                aria-pressed={!form.data.per_variant_photo}
                                onClick={() => form.setData('per_variant_photo', false)}
                                className={segmentButtonClass(!form.data.per_variant_photo)}
                            >
                                Shared
                            </button>
                            <button
                                type="button"
                                aria-pressed={form.data.per_variant_photo}
                                onClick={() => form.setData('per_variant_photo', true)}
                                className={segmentButtonClass(form.data.per_variant_photo)}
                            >
                                Each
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border-2 border-card-border p-3">
                        <span className="text-sm">
                            <b className="block">Description</b>
                            <span className="text-[#4A5568]">One for all options or one each</span>
                        </span>
                        <div
                            role="group"
                            aria-label="Description mode"
                            className="inline-flex rounded-xl bg-[#F1EEEA] p-1"
                        >
                            <button
                                type="button"
                                aria-pressed={!form.data.per_variant_description}
                                onClick={() => form.setData('per_variant_description', false)}
                                className={segmentButtonClass(!form.data.per_variant_description)}
                            >
                                Shared
                            </button>
                            <button
                                type="button"
                                aria-pressed={form.data.per_variant_description}
                                onClick={() => form.setData('per_variant_description', true)}
                                className={segmentButtonClass(form.data.per_variant_description)}
                            >
                                Each
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="m-0 text-[13px] font-semibold tracking-[1px] text-blue uppercase">Paid add-ons</p>
                        <span className="text-[12px] text-[#4A5568]">
                            Tick what this dish offers. Edit the list here for every dish.
                        </span>
                    </div>

                    {form.data.addons.length > 0 ? (
                        <div className="mt-1 divide-y divide-[#F1EEEA]">
                            {form.data.addons.map((addon, index) => (
                                <div
                                    key={addon.id ?? `new-addon-${index}`}
                                    className="flex flex-wrap items-center gap-2 py-2"
                                >
                                    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
                                        <input
                                            type="checkbox"
                                            checked={addon.offered}
                                            onChange={(event) => updateAddon(index, { offered: event.target.checked })}
                                            aria-label={`Offer ${addon.name || 'add-on'}`}
                                            className="m-0 h-5 w-5 accent-blue"
                                        />
                                        Offered
                                    </label>
                                    <StaffInput
                                        aria-label="Add-on name"
                                        value={addon.name}
                                        onChange={(event) => updateAddon(index, { name: event.target.value })}
                                        error={fieldError(`addons.${index}.name`)}
                                        placeholder="Add-on name"
                                        maxLength={80}
                                        containerClassName="min-w-[150px] flex-1"
                                    />
                                    <StaffInput
                                        aria-label="Add-on price"
                                        type="number"
                                        min={1}
                                        step={1}
                                        inputMode="numeric"
                                        prefix="Rs"
                                        value={addon.price}
                                        onChange={(event) => updateAddon(index, { price: event.target.value })}
                                        error={fieldError(`addons.${index}.price`)}
                                        containerClassName="w-[140px]"
                                    />
                                    <StaffIconButton
                                        label="Delete add-on"
                                        variant="ghost"
                                        onClick={() => removeAddon(index)}
                                    >
                                        <KitIcon name="trash" size={18} className="text-[#B42318]" />
                                    </StaffIconButton>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="mt-2 mb-0 text-sm text-[#4A5568]">No add-ons yet.</p>
                    )}

                    <StaffButton
                        variant="secondary"
                        icon={<KitIcon name="plus" size={18} />}
                        onClick={addAddon}
                        className="mt-2"
                    >
                        Add add-on
                    </StaffButton>
                </div>

                <div className="mt-5">
                    <p className="mt-0 mb-2 text-[13px] font-semibold tracking-[1px] text-blue uppercase">
                        Tags and visibility
                    </p>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                        {TAG_OPTIONS.map((tag) => (
                            <label
                                key={tag.value}
                                className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink"
                            >
                                <input
                                    type="checkbox"
                                    checked={form.data.tags.includes(tag.value)}
                                    onChange={() => toggleTag(tag.value)}
                                    aria-label={tag.label}
                                    className="m-0 h-5 w-5 accent-blue"
                                />
                                {tag.label}
                            </label>
                        ))}
                        <span className="flex-1" />
                        <span className="flex min-h-11 items-center gap-2 text-sm">
                            Whole dish sold out
                            <StaffSwitch
                                checked={form.data.sold_out}
                                onChange={(checked) => form.setData('sold_out', checked)}
                                label="Whole dish sold out"
                                tone="danger"
                            />
                        </span>
                        <span className="flex min-h-11 items-center gap-2 text-sm">
                            Hidden
                            <StaffSwitch
                                checked={form.data.hidden}
                                onChange={(checked) => form.setData('hidden', checked)}
                                label="Hidden"
                            />
                        </span>
                    </div>
                    {fieldError('tags') && (
                        <p role="alert" className="mt-1 mb-0 text-[13px] font-semibold text-[#9B1C1C]">
                            {fieldError('tags')}
                        </p>
                    )}
                    <p className="mt-2 mb-0 text-[13px] text-[#4A5568]">
                        Price changes apply to new orders only. Open orders keep the old price.
                    </p>
                </div>
            </form>
        </AdminLayout>
    );
}
