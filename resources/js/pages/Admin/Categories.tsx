import { router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';

import { AdminLayout } from '../../components/AdminLayout';
import { KitIcon, StaffButton, StaffIconButton, StaffInput, StaffLink } from '../../components/kit';

interface CategoryRow {
    id: number;
    name: string;
    position: number;
    hidden: boolean;
    dishCount: number;
}

interface CategoriesProps {
    categories: CategoryRow[];
}

export default function AdminCategories({ categories }: CategoriesProps) {
    const [rows, setRows] = useState(categories);
    const [adding, setAdding] = useState(false);
    const [renamingId, setRenamingId] = useState<number | null>(null);
    const [dragId, setDragId] = useState<number | null>(null);
    const [dragOverId, setDragOverId] = useState<number | null>(null);
    const addForm = useForm({ name: '' });
    const renameForm = useForm({ name: '' });

    useEffect(() => {
        setRows(categories);
    }, [categories]);

    function applyOrder(next: CategoryRow[]) {
        setRows(next);
        router.post(
            '/admin/menu/categories/reorder',
            { ids: next.map((row) => row.id) },
            {
                preserveScroll: true,
                onError: () => setRows(categories),
            },
        );
    }

    function moveCategory(sourceId: number, targetId: number) {
        const sourceIndex = rows.findIndex((row) => row.id === sourceId);
        const targetIndex = rows.findIndex((row) => row.id === targetId);

        if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) {
            return;
        }

        const next = [...rows];
        const [moved] = next.splice(sourceIndex, 1);
        next.splice(targetIndex, 0, moved);
        applyOrder(next);
    }

    function moveCategoryByOffset(category: CategoryRow, offset: number) {
        const index = rows.findIndex((row) => row.id === category.id);
        const target = rows[index + offset];

        if (target) {
            moveCategory(category.id, target.id);
        }
    }

    function handleReorderKey(event: KeyboardEvent<HTMLButtonElement>, category: CategoryRow) {
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            moveCategoryByOffset(category, -1);
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            moveCategoryByOffset(category, 1);
        }
    }

    function toggleHidden(category: CategoryRow) {
        const hidden = !category.hidden;
        setRows((current) => current.map((row) => (row.id === category.id ? { ...row, hidden } : row)));
        router.post(
            `/admin/menu/categories/${category.id}/hidden`,
            { hidden },
            {
                preserveScroll: true,
                onError: () => setRows(categories),
            },
        );
    }

    function startRename(category: CategoryRow) {
        setRenamingId(category.id);
        renameForm.setData('name', category.name);
        renameForm.clearErrors();
    }

    function cancelRename() {
        setRenamingId(null);
        renameForm.reset();
        renameForm.clearErrors();
    }

    function submitRename(event: FormEvent<HTMLFormElement>, categoryId: number) {
        event.preventDefault();
        renameForm.post(`/admin/menu/categories/${categoryId}/rename`, {
            preserveScroll: true,
            onSuccess: () => {
                setRenamingId(null);
                renameForm.reset();
            },
        });
    }

    function submitAdd(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        addForm.post('/admin/menu/categories', {
            preserveScroll: true,
            onSuccess: () => {
                addForm.reset();
                setAdding(false);
            },
        });
    }

    function cancelAdd() {
        setAdding(false);
        addForm.reset();
        addForm.clearErrors();
    }

    return (
        <AdminLayout title="Categories">
            <div className="flex flex-col gap-4">
                <section className="rounded-[18px] border-[3px] border-ink bg-white p-4 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className="m-0 font-display text-[28px] leading-tight font-black">Categories</h2>
                            <p className="mt-1 mb-0 text-sm text-[#4A5568]">
                                Drag to reorder the menu. Hidden categories vanish from the public site.
                            </p>
                        </div>
                        <StaffLink href="/admin/menu" variant="secondary">
                            Menu dishes
                        </StaffLink>
                    </div>
                </section>

                <section className="rounded-[18px] border-2 border-card-border bg-white p-4 md:p-5">
                    <div className="mb-2 flex items-center justify-between gap-3">
                        <h3 className="m-0 font-display text-lg font-semibold">Menu order</h3>
                        {!adding && (
                            <StaffButton
                                variant="secondary"
                                icon={<KitIcon name="plus" size={16} />}
                                onClick={() => {
                                    setAdding(true);
                                    addForm.clearErrors();
                                }}
                            >
                                Add
                            </StaffButton>
                        )}
                    </div>

                    {adding && (
                        <form
                            onSubmit={submitAdd}
                            noValidate
                            className="mb-3 flex flex-col gap-2 rounded-2xl bg-cream p-3 sm:flex-row sm:items-start"
                        >
                            <StaffInput
                                autoFocus
                                aria-label="New category name"
                                value={addForm.data.name}
                                onChange={(event) => addForm.setData('name', event.target.value)}
                                error={addForm.errors.name}
                                placeholder="Category name"
                                maxLength={80}
                                containerClassName="flex-1"
                            />
                            <div className="flex gap-2">
                                <StaffButton type="submit" loading={addForm.processing} loadingLabel="Adding…">
                                    Add
                                </StaffButton>
                                <StaffButton variant="secondary" onClick={cancelAdd}>
                                    Cancel
                                </StaffButton>
                            </div>
                        </form>
                    )}

                    <ul className="m-0 flex list-none flex-col divide-y divide-[#F1EEEA] p-0">
                        {rows.map((category) => (
                            <li
                                key={category.id}
                                onDragOver={(event) => {
                                    event.preventDefault();
                                    if (dragOverId !== category.id) {
                                        setDragOverId(category.id);
                                    }
                                }}
                                onDragLeave={() => {
                                    if (dragOverId === category.id) {
                                        setDragOverId(null);
                                    }
                                }}
                                onDrop={(event) => {
                                    event.preventDefault();
                                    setDragOverId(null);
                                    if (dragId !== null) {
                                        moveCategory(dragId, category.id);
                                    }
                                    setDragId(null);
                                }}
                                className={`flex min-h-14 flex-wrap items-center gap-2 rounded-xl px-1 py-1.5 transition-colors ${
                                    dragOverId === category.id ? 'bg-[#EEF3FA]' : ''
                                }`}
                            >
                                <button
                                    type="button"
                                    draggable
                                    aria-label={`Reorder ${category.name}. Use arrow keys to move.`}
                                    onDragStart={(event) => {
                                        event.dataTransfer.effectAllowed = 'move';
                                        setDragId(category.id);
                                    }}
                                    onDragEnd={() => {
                                        setDragId(null);
                                        setDragOverId(null);
                                    }}
                                    onKeyDown={(event) => handleReorderKey(event, category)}
                                    className="inline-flex h-11 w-11 shrink-0 cursor-grab items-center justify-center rounded-xl border-0 bg-transparent text-[#9CA3AF] hover:bg-cream focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:outline-none active:cursor-grabbing"
                                >
                                    <KitIcon name="drag" size={18} />
                                </button>

                                {renamingId === category.id ? (
                                    <form
                                        onSubmit={(event) => submitRename(event, category.id)}
                                        noValidate
                                        className="flex min-w-0 flex-1 flex-wrap items-start gap-2"
                                    >
                                        <StaffInput
                                            autoFocus
                                            aria-label="Category name"
                                            value={renameForm.data.name}
                                            onChange={(event) => renameForm.setData('name', event.target.value)}
                                            error={renameForm.errors.name}
                                            maxLength={80}
                                            containerClassName="min-w-[180px] flex-1"
                                            onKeyDown={(event) => {
                                                if (event.key === 'Escape') {
                                                    cancelRename();
                                                }
                                            }}
                                        />
                                        <div className="flex gap-2">
                                            <StaffButton
                                                type="submit"
                                                loading={renameForm.processing}
                                                loadingLabel="Saving…"
                                            >
                                                Save
                                            </StaffButton>
                                            <StaffButton variant="secondary" onClick={cancelRename}>
                                                Cancel
                                            </StaffButton>
                                        </div>
                                    </form>
                                ) : (
                                    <>
                                        <span
                                            className={`min-w-0 flex-1 truncate text-[15px] ${
                                                category.hidden ? 'text-[#9CA3AF]' : 'text-ink'
                                            }`}
                                        >
                                            {category.name}{' '}
                                            <span className="text-[13px] text-[#4A5568]">
                                                · {category.dishCount} {category.dishCount === 1 ? 'dish' : 'dishes'}
                                            </span>
                                            {category.hidden && (
                                                <span className="ml-2 inline-flex items-center rounded-full bg-[#F1EEEA] px-2.5 py-1 text-[11px] font-semibold text-[#6B7280]">
                                                    HIDDEN
                                                </span>
                                            )}
                                        </span>

                                        <StaffIconButton
                                            label={category.hidden ? `Show ${category.name}` : `Hide ${category.name}`}
                                            variant="ghost"
                                            onClick={() => toggleHidden(category)}
                                        >
                                            <KitIcon name={category.hidden ? 'eye-off' : 'eye'} size={18} />
                                        </StaffIconButton>
                                        <StaffIconButton
                                            label={`Rename ${category.name}`}
                                            variant="ghost"
                                            onClick={() => startRename(category)}
                                        >
                                            <KitIcon name="edit" size={18} />
                                        </StaffIconButton>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>

                    {rows.length === 0 && (
                        <p className="mt-2 mb-0 py-6 text-center text-sm text-[#4A5568]">
                            No categories yet. Add the first one.
                        </p>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}
