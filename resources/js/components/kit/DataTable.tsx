import type { ReactNode } from 'react';

import { cx } from './classNames';
import { KitIcon } from './icons';

export interface DataTableColumn<T> {
    key: string;
    header: ReactNode;
    render: (row: T) => ReactNode;
    align?: 'left' | 'center' | 'right';
    width?: string;
    sortable?: boolean;
}

interface DataTableProps<T> {
    columns: DataTableColumn<T>[];
    rows: T[];
    rowKey: (row: T) => string | number;
    renderMobileCard: (row: T) => ReactNode;
    caption?: string;
    selectable?: boolean;
    selectedKeys?: Array<string | number>;
    onSelectionChange?: (keys: Array<string | number>) => void;
    empty?: ReactNode;
    view?: 'auto' | 'table' | 'cards';
    className?: string;
}

const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
};

export function DataTable<T>({
    columns,
    rows,
    rowKey,
    renderMobileCard,
    caption,
    selectable = false,
    selectedKeys = [],
    onSelectionChange,
    empty,
    view = 'auto',
    className,
}: DataTableProps<T>) {
    const selected = new Set(selectedKeys);
    const allSelected = rows.length > 0 && rows.every((row) => selected.has(rowKey(row)));
    const someSelected = rows.some((row) => selected.has(rowKey(row)));

    const toggleRow = (key: string | number) => {
        if (!onSelectionChange) return;
        if (selected.has(key)) {
            onSelectionChange(selectedKeys.filter((item) => item !== key));
        } else {
            onSelectionChange([...selectedKeys, key]);
        }
    };

    const toggleAll = () => {
        if (!onSelectionChange) return;
        onSelectionChange(allSelected ? [] : rows.map(rowKey));
    };

    const tableWrapperClass =
        view === 'cards' ? 'hidden' : view === 'table' ? 'overflow-x-auto' : 'hidden overflow-x-auto md:block';
    const cardsClass =
        view === 'table' ? 'hidden' : view === 'cards' ? 'flex flex-col gap-2.5' : 'flex flex-col gap-2.5 md:hidden';

    const emptyState = (
        <div className="rounded-[18px] border-2 border-card-border bg-white px-4 py-8 text-center font-sans text-sm text-[#4A5568]">
            {empty ?? 'Nothing here yet.'}
        </div>
    );

    return (
        <div className={cx('font-sans', className)}>
            <div className={tableWrapperClass}>
                {rows.length === 0 ? (
                    emptyState
                ) : (
                    <table
                        aria-label={caption}
                        className="w-full border-separate border-spacing-0 overflow-hidden rounded-[18px] border-2 border-card-border bg-white font-sans text-[14px] text-ink"
                    >
                        <thead>
                            <tr>
                                {selectable && (
                                    <th
                                        scope="col"
                                        className="w-10 border-b border-[#F1EEEA] bg-[#FFF3E3] px-3 py-3 text-left"
                                    >
                                        <input
                                            type="checkbox"
                                            aria-label="Select all rows"
                                            checked={allSelected}
                                            ref={(input) => {
                                                if (input) {
                                                    input.indeterminate = !allSelected && someSelected;
                                                }
                                            }}
                                            onChange={toggleAll}
                                            className="m-0 h-[18px] w-[18px] align-middle accent-blue"
                                        />
                                    </th>
                                )}
                                {columns.map((column) => (
                                    <th
                                        key={column.key}
                                        scope="col"
                                        style={column.width ? { width: column.width } : undefined}
                                        className={cx(
                                            'border-b border-[#F1EEEA] bg-[#FFF3E3] px-3 py-3 text-[13px] font-semibold whitespace-nowrap text-[#374151]',
                                            alignClass[column.align ?? 'left'],
                                        )}
                                    >
                                        <span className="inline-flex items-center gap-1">
                                            {column.header}
                                            {column.sortable && (
                                                <span aria-hidden="true" className="text-[10px] text-[#8A8A8A]">
                                                    ▲▼
                                                </span>
                                            )}
                                        </span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, index) => {
                                const key = rowKey(row);
                                const isSelected = selected.has(key);
                                const isLast = index === rows.length - 1;
                                return (
                                    <tr
                                        key={key}
                                        className={cx(
                                            'transition-colors hover:bg-cream',
                                            isSelected && 'bg-[#EEF3FA] hover:bg-[#EEF3FA]',
                                        )}
                                    >
                                        {selectable && (
                                            <td
                                                className={cx(
                                                    'px-3 py-1.5 align-middle',
                                                    !isLast && 'border-b border-[#F1EEEA]',
                                                    isSelected && 'shadow-[inset_4px_0_0_#466695]',
                                                )}
                                            >
                                                <input
                                                    type="checkbox"
                                                    aria-label={`Select row ${key}`}
                                                    checked={isSelected}
                                                    onChange={() => toggleRow(key)}
                                                    className="m-0 h-[18px] w-[18px] align-middle accent-blue"
                                                />
                                            </td>
                                        )}
                                        {columns.map((column, columnIndex) => (
                                            <td
                                                key={column.key}
                                                className={cx(
                                                    'px-3 py-1.5 align-middle text-[14px]',
                                                    alignClass[column.align ?? 'left'],
                                                    !isLast && 'border-b border-[#F1EEEA]',
                                                    isSelected &&
                                                        columnIndex === 0 &&
                                                        !selectable &&
                                                        'shadow-[inset_4px_0_0_#466695]',
                                                )}
                                            >
                                                {column.render(row)}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            <div className={cardsClass}>
                {rows.length === 0
                    ? emptyState
                    : rows.map((row) => <div key={rowKey(row)}>{renderMobileCard(row)}</div>)}
            </div>
        </div>
    );
}

interface DataTableActionProps {
    label: string;
    icon: 'eye' | 'more' | 'receipt' | 'edit' | 'trash';
    onClick?: () => void;
}

export function DataTableAction({ label, icon, onClick }: DataTableActionProps) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-[#2F4A72] hover:bg-[#EEF3FA] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2"
        >
            <KitIcon name={icon} size={18} />
        </button>
    );
}
