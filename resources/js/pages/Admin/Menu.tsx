import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

import { AdminLayout } from '../../components/AdminLayout';
import { KitIcon, StaffIconButton, StaffLink, StaffSwitch, formatRs } from '../../components/kit';

interface CategoryRow {
    id: number;
    name: string;
    position: number;
    hidden: boolean;
}

interface DishRow {
    id: number;
    categoryId: number;
    name: string;
    slug: string;
    basePrice: number;
    hidden: boolean;
    soldOut: boolean;
    position: number;
    variantCount: number;
    soldOutVariants: string[];
    addonCount: number;
    priceMin: number;
    priceMax: number;
    tags: string[];
}

interface MenuProps {
    categories: CategoryRow[];
    dishes: DishRow[];
}

function dishInitials(name: string): string {
    const words = name
        .trim()
        .split(/\s+/)
        .filter((word) => /^[A-Za-z0-9]/.test(word));

    if (words.length === 0) {
        return '?';
    }

    if (words.length === 1) {
        return words[0].slice(0, 2);
    }

    return words
        .slice(0, 2)
        .map((word) => word[0])
        .join('');
}

function priceLabel(dish: DishRow): string {
    if (dish.priceMin === dish.priceMax) {
        return formatRs(dish.priceMin);
    }

    return `Rs ${dish.priceMin.toLocaleString('en-US')}–${dish.priceMax.toLocaleString('en-US')}`;
}

const tagStyles: Record<string, string> = {
    veg: 'bg-[#E6F4EC] text-[#1E6B43]',
    'non-veg': 'bg-[#FDECEA] text-[#9B1C1C]',
    non_veg: 'bg-[#FDECEA] text-[#9B1C1C]',
    new: 'bg-[#DCE6F4] text-[#2F4A72]',
    bestseller: 'bg-[#FFE2C2] text-[#8A3D00]',
};

function tagLabel(tag: string): string {
    return tag.replace(/[-_]/g, ' ').toUpperCase();
}

function renderOptions(dish: DishRow): ReactNode {
    const parts: string[] = [];

    if (dish.variantCount > 0) {
        parts.push(`${dish.variantCount} ${dish.variantCount === 1 ? 'variant' : 'variants'}`);
    }

    if (dish.addonCount > 0) {
        parts.push(`${dish.addonCount} ${dish.addonCount === 1 ? 'add-on' : 'add-ons'}`);
    }

    if (parts.length === 0) {
        return '—';
    }

    return (
        <>
            {parts.join(' · ')}
            {dish.soldOutVariants.length > 0 && (
                <span className="text-[#9B1C1C]"> · {dish.soldOutVariants.join(', ')} sold out</span>
            )}
        </>
    );
}

function renderTags(dish: DishRow): ReactNode {
    if (dish.tags.length === 0) {
        return <span className="text-[#9CA3AF]">—</span>;
    }

    return (
        <span className="flex flex-wrap gap-1.5">
            {dish.tags.map((tag) => (
                <span
                    key={tag}
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                        tagStyles[tag.toLowerCase()] ?? 'bg-[#F1EEEA] text-[#4A5568]'
                    }`}
                >
                    {tagLabel(tag)}
                </span>
            ))}
        </span>
    );
}

export default function AdminMenu({ categories, dishes }: MenuProps) {
    const [dishRows, setDishRows] = useState(dishes);
    const [dragId, setDragId] = useState<number | null>(null);
    const [dragOverId, setDragOverId] = useState<number | null>(null);

    useEffect(() => {
        setDishRows(dishes);
    }, [dishes]);

    function dishesInCategory(categoryId: number): DishRow[] {
        return dishRows
            .filter((dish) => dish.categoryId === categoryId)
            .sort((a, b) => a.position - b.position || a.id - b.id);
    }

    function moveDish(categoryId: number, sourceId: number, targetId: number) {
        const ids = dishesInCategory(categoryId).map((dish) => dish.id);
        const sourceIndex = ids.indexOf(sourceId);
        const targetIndex = ids.indexOf(targetId);

        if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) {
            return;
        }

        const [moved] = ids.splice(sourceIndex, 1);
        ids.splice(targetIndex, 0, moved);

        const nextRows = dishRows.map((dish) => {
            const index = ids.indexOf(dish.id);
            return index >= 0 ? { ...dish, position: index + 1 } : dish;
        });

        setDishRows(nextRows);
        router.post(
            `/admin/menu/categories/${categoryId}/dishes/reorder`,
            { ids },
            {
                preserveScroll: true,
                onError: () => setDishRows(dishes),
            },
        );
    }

    function moveDishByOffset(categoryId: number, dishId: number, offset: number) {
        const ordered = dishesInCategory(categoryId);
        const index = ordered.findIndex((dish) => dish.id === dishId);
        const target = ordered[index + offset];

        if (target) {
            moveDish(categoryId, dishId, target.id);
        }
    }

    function handleReorderKey(event: KeyboardEvent<HTMLButtonElement>, categoryId: number, dishId: number) {
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            moveDishByOffset(categoryId, dishId, -1);
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            moveDishByOffset(categoryId, dishId, 1);
        }
    }

    function toggleHidden(dish: DishRow) {
        const hidden = !dish.hidden;
        setDishRows((current) => current.map((row) => (row.id === dish.id ? { ...row, hidden } : row)));
        router.post(
            `/admin/menu/dishes/${dish.id}/hidden`,
            { hidden },
            {
                preserveScroll: true,
                onError: () => setDishRows(dishes),
            },
        );
    }

    function toggleSoldOut(dish: DishRow) {
        const soldOut = !dish.soldOut;
        setDishRows((current) => current.map((row) => (row.id === dish.id ? { ...row, soldOut } : row)));
        router.post(
            `/admin/menu/dishes/${dish.id}/sold-out`,
            { sold_out: soldOut },
            {
                preserveScroll: true,
                onError: () => setDishRows(dishes),
            },
        );
    }

    function dishInitialsClass(dish: DishRow): string {
        if (dish.hidden) {
            return 'bg-[#EDEDED] text-[#6B7280]';
        }

        return dish.id % 2 === 0 ? 'bg-[#DCE6F4] text-[#2F4A72]' : 'bg-[#FFE2C2] text-[#8A3D00]';
    }

    function dragHandle(dish: DishRow, categoryId: number) {
        return (
            <button
                type="button"
                draggable
                aria-label={`Reorder ${dish.name}. Use arrow keys to move.`}
                onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move';
                    setDragId(dish.id);
                }}
                onDragEnd={() => {
                    setDragId(null);
                    setDragOverId(null);
                }}
                onKeyDown={(event) => handleReorderKey(event, categoryId, dish.id)}
                className="inline-flex h-11 w-11 shrink-0 cursor-grab items-center justify-center rounded-xl border-0 bg-transparent text-[#9CA3AF] hover:bg-cream focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:outline-none active:cursor-grabbing"
            >
                <KitIcon name="drag" size={18} />
            </button>
        );
    }

    return (
        <AdminLayout title="Menu">
            <div className="flex flex-col gap-4">
                <section className="rounded-[18px] border-[3px] border-ink bg-white p-4 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className="m-0 font-display text-[28px] leading-tight font-black">Menu dishes</h2>
                            <p className="mt-1 mb-0 max-w-[620px] text-sm text-[#4A5568]">
                                Drag to reorder dishes inside a category. Hidden categories and dishes never show on the
                                public site.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <StaffLink href="/admin/menu/categories" variant="secondary">
                                Categories
                            </StaffLink>
                            <StaffLink href="/admin/menu/create">
                                <KitIcon name="plus" size={18} />
                                Add dish
                            </StaffLink>
                        </div>
                    </div>
                </section>

                {categories.map((category) => {
                    const categoryDishes = dishesInCategory(category.id);

                    return (
                        <section
                            key={category.id}
                            aria-labelledby={`menu-category-${category.id}`}
                            className={`overflow-hidden rounded-[18px] border-2 border-card-border bg-white ${
                                category.hidden ? 'opacity-80' : ''
                            }`}
                        >
                            <header className="flex flex-wrap items-center gap-2 border-b border-[#F1EEEA] px-4 py-3 md:px-5">
                                <h3
                                    id={`menu-category-${category.id}`}
                                    className={`m-0 font-display text-xl font-black ${
                                        category.hidden ? 'text-[#6B7280]' : ''
                                    }`}
                                >
                                    {category.name}
                                </h3>
                                <span className="text-xs text-[#4A5568]">
                                    · {categoryDishes.length} {categoryDishes.length === 1 ? 'dish' : 'dishes'}
                                </span>
                                {category.hidden && (
                                    <span className="inline-flex items-center rounded-full bg-[#F1EEEA] px-2.5 py-1 text-[11px] font-semibold text-[#6B7280]">
                                        HIDDEN CATEGORY
                                    </span>
                                )}
                            </header>

                            {categoryDishes.length === 0 ? (
                                <p className="m-0 px-4 py-8 text-center text-sm text-[#4A5568] md:px-5">
                                    No dishes in this category yet.
                                </p>
                            ) : (
                                <>
                                    <div className="hidden overflow-x-auto md:block">
                                        <table
                                            aria-label={`${category.name} dishes`}
                                            className="w-full border-separate border-spacing-0 font-sans text-[14px] text-ink"
                                        >
                                            <thead>
                                                <tr>
                                                    <th scope="col" className="w-12 bg-[#FFF3E3] px-2 py-3" />
                                                    <th
                                                        scope="col"
                                                        className="border-b border-[#F1EEEA] bg-[#FFF3E3] px-3 py-3 text-left text-[13px] font-semibold whitespace-nowrap text-[#374151]"
                                                    >
                                                        Dish
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="border-b border-[#F1EEEA] bg-[#FFF3E3] px-3 py-3 text-left text-[13px] font-semibold whitespace-nowrap text-[#374151]"
                                                    >
                                                        Options
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="border-b border-[#F1EEEA] bg-[#FFF3E3] px-3 py-3 text-right text-[13px] font-semibold whitespace-nowrap text-[#374151]"
                                                    >
                                                        Price
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="border-b border-[#F1EEEA] bg-[#FFF3E3] px-3 py-3 text-left text-[13px] font-semibold whitespace-nowrap text-[#374151]"
                                                    >
                                                        Tags
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="border-b border-[#F1EEEA] bg-[#FFF3E3] px-3 py-3 text-center text-[13px] font-semibold whitespace-nowrap text-[#374151]"
                                                    >
                                                        Sold out
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="border-b border-[#F1EEEA] bg-[#FFF3E3] px-3 py-3 text-center text-[13px] font-semibold whitespace-nowrap text-[#374151]"
                                                    >
                                                        Shown
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="border-b border-[#F1EEEA] bg-[#FFF3E3] px-2 py-3 text-right text-[13px] font-semibold whitespace-nowrap text-[#374151]"
                                                    >
                                                        <span className="sr-only">Edit</span>
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {categoryDishes.map((dish, index) => (
                                                    <tr
                                                        key={dish.id}
                                                        onDragOver={(event) => {
                                                            event.preventDefault();
                                                            if (dragOverId !== dish.id) {
                                                                setDragOverId(dish.id);
                                                            }
                                                        }}
                                                        onDragLeave={() => {
                                                            if (dragOverId === dish.id) {
                                                                setDragOverId(null);
                                                            }
                                                        }}
                                                        onDrop={(event) => {
                                                            event.preventDefault();
                                                            setDragOverId(null);
                                                            if (dragId !== null) {
                                                                moveDish(category.id, dragId, dish.id);
                                                            }
                                                            setDragId(null);
                                                        }}
                                                        className={`transition-colors hover:bg-cream ${
                                                            dragOverId === dish.id ? 'bg-[#EEF3FA]' : ''
                                                        }`}
                                                    >
                                                        <td
                                                            className={`px-2 py-1.5 align-middle ${
                                                                index < categoryDishes.length - 1
                                                                    ? 'border-b border-[#F1EEEA]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            {dragHandle(dish, category.id)}
                                                        </td>
                                                        <td
                                                            className={`px-3 py-1.5 align-middle ${
                                                                index < categoryDishes.length - 1
                                                                    ? 'border-b border-[#F1EEEA]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <span className="inline-flex items-center gap-2.5">
                                                                <span
                                                                    aria-hidden="true"
                                                                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] font-display text-sm font-black ${dishInitialsClass(dish)}`}
                                                                >
                                                                    {dishInitials(dish.name)}
                                                                </span>
                                                                <b
                                                                    className={
                                                                        dish.hidden
                                                                            ? 'font-semibold text-[#6B7280]'
                                                                            : 'font-semibold'
                                                                    }
                                                                >
                                                                    {dish.name}
                                                                </b>
                                                            </span>
                                                        </td>
                                                        <td
                                                            className={`px-3 py-1.5 align-middle text-[13px] text-[#374151] ${
                                                                index < categoryDishes.length - 1
                                                                    ? 'border-b border-[#F1EEEA]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            {renderOptions(dish)}
                                                        </td>
                                                        <td
                                                            className={`px-3 py-1.5 text-right align-middle whitespace-nowrap ${
                                                                index < categoryDishes.length - 1
                                                                    ? 'border-b border-[#F1EEEA]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            {priceLabel(dish)}
                                                        </td>
                                                        <td
                                                            className={`px-3 py-1.5 align-middle ${
                                                                index < categoryDishes.length - 1
                                                                    ? 'border-b border-[#F1EEEA]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            {renderTags(dish)}
                                                        </td>
                                                        <td
                                                            className={`px-3 py-1.5 text-center align-middle ${
                                                                index < categoryDishes.length - 1
                                                                    ? 'border-b border-[#F1EEEA]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <StaffSwitch
                                                                checked={dish.soldOut}
                                                                onChange={() => toggleSoldOut(dish)}
                                                                label={`${dish.name} sold out`}
                                                                tone="danger"
                                                                size="compact"
                                                            />
                                                        </td>
                                                        <td
                                                            className={`px-3 py-1.5 text-center align-middle ${
                                                                index < categoryDishes.length - 1
                                                                    ? 'border-b border-[#F1EEEA]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <StaffSwitch
                                                                checked={!dish.hidden}
                                                                onChange={() => toggleHidden(dish)}
                                                                label={`${dish.name} shown`}
                                                                size="compact"
                                                            />
                                                        </td>
                                                        <td
                                                            className={`px-2 py-1.5 text-right align-middle ${
                                                                index < categoryDishes.length - 1
                                                                    ? 'border-b border-[#F1EEEA]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <StaffIconButton
                                                                label={`Edit ${dish.name}`}
                                                                variant="ghost"
                                                                href={`/admin/menu/${dish.id}`}
                                                            >
                                                                <KitIcon name="edit" size={18} />
                                                            </StaffIconButton>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="flex flex-col divide-y divide-[#F1EEEA] md:hidden">
                                        {categoryDishes.map((dish) => (
                                            <div
                                                key={dish.id}
                                                onDragOver={(event) => {
                                                    event.preventDefault();
                                                    if (dragOverId !== dish.id) {
                                                        setDragOverId(dish.id);
                                                    }
                                                }}
                                                onDragLeave={() => {
                                                    if (dragOverId === dish.id) {
                                                        setDragOverId(null);
                                                    }
                                                }}
                                                onDrop={(event) => {
                                                    event.preventDefault();
                                                    setDragOverId(null);
                                                    if (dragId !== null) {
                                                        moveDish(category.id, dragId, dish.id);
                                                    }
                                                    setDragId(null);
                                                }}
                                                className={`flex flex-col gap-2 p-3 ${
                                                    dragOverId === dish.id ? 'bg-[#EEF3FA]' : ''
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    {dragHandle(dish, category.id)}
                                                    <span
                                                        aria-hidden="true"
                                                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] font-display text-sm font-black ${dishInitialsClass(dish)}`}
                                                    >
                                                        {dishInitials(dish.name)}
                                                    </span>
                                                    <b
                                                        className={`min-w-0 flex-1 truncate ${
                                                            dish.hidden ? 'text-[#6B7280]' : ''
                                                        }`}
                                                    >
                                                        {dish.name}
                                                    </b>
                                                    <span className="shrink-0 text-sm whitespace-nowrap">
                                                        {priceLabel(dish)}
                                                    </span>
                                                    <StaffIconButton
                                                        label={`Edit ${dish.name}`}
                                                        variant="ghost"
                                                        href={`/admin/menu/${dish.id}`}
                                                    >
                                                        <KitIcon name="edit" size={18} />
                                                    </StaffIconButton>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-[52px] text-[13px] text-[#374151]">
                                                    <span>{renderOptions(dish)}</span>
                                                    {renderTags(dish)}
                                                </div>
                                                <div className="flex flex-wrap items-center gap-4 pl-[52px] text-[12px] text-[#4A5568]">
                                                    <span className="flex items-center gap-2">
                                                        Sold out
                                                        <StaffSwitch
                                                            checked={dish.soldOut}
                                                            onChange={() => toggleSoldOut(dish)}
                                                            label={`${dish.name} sold out`}
                                                            tone="danger"
                                                            size="compact"
                                                        />
                                                    </span>
                                                    <span className="flex items-center gap-2">
                                                        Shown
                                                        <StaffSwitch
                                                            checked={!dish.hidden}
                                                            onChange={() => toggleHidden(dish)}
                                                            label={`${dish.name} shown`}
                                                            size="compact"
                                                        />
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </section>
                    );
                })}

                {categories.length === 0 && (
                    <section className="rounded-[18px] border-2 border-card-border bg-white px-4 py-10 text-center text-sm text-[#4A5568]">
                        No categories yet. Add categories first.
                    </section>
                )}
            </div>
        </AdminLayout>
    );
}
