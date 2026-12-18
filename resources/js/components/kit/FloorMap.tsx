import type { ReactNode } from 'react';

import { cx } from './classNames';

export type TableState = 'free' | 'occupied' | 'new_order' | 'food_ready' | 'bill_unpaid' | 'paid';

export interface FloorTable {
    id: string;
    name: string;
    cell: string;
    state: TableState;
    statusLabel?: string;
    detail?: string;
    area?: 'inside' | 'outside';
}

export const TABLE_STATE_META: Record<
    TableState,
    { label: string; tileClass: string; legendClass: string; dotColor: string }
> = {
    free: {
        label: 'Free',
        tileClass: 'border-[#9CA3AF] bg-white text-[#374151]',
        legendClass: 'border-2 border-[#9CA3AF] bg-white text-[#374151]',
        dotColor: '#9CA3AF',
    },
    occupied: {
        label: 'Occupied',
        tileClass: 'border-blue bg-[#DCE6F4] text-[#2F4A72]',
        legendClass: 'border-2 border-blue bg-[#DCE6F4] text-[#2F4A72]',
        dotColor: '#466695',
    },
    new_order: {
        label: 'New order',
        tileClass: 'border-orange bg-[#FFE2C2] text-[#8A3D00]',
        legendClass: 'border-2 border-orange bg-[#FFE2C2] text-[#8A3D00]',
        dotColor: '#F48F27',
    },
    food_ready: {
        label: 'Food ready',
        tileClass: 'border-success bg-[#E6F4EC] text-[#1E6B43]',
        legendClass: 'border-2 border-success bg-[#E6F4EC] text-[#1E6B43]',
        dotColor: '#2F8F5B',
    },
    bill_unpaid: {
        label: 'Bill unpaid',
        tileClass: 'border-danger bg-[#FDECEA] text-[#9B1C1C]',
        legendClass: 'border-2 border-danger bg-[#FDECEA] text-[#9B1C1C]',
        dotColor: '#B42318',
    },
    paid: {
        label: 'Paid · free it?',
        tileClass: 'border-[#B45309] bg-[#F1EEEA] text-[#374151]',
        legendClass: 'border-2 border-[#B45309] bg-[#F1EEEA] text-[#374151]',
        dotColor: '#B45309',
    },
};

interface TableTileProps {
    table: FloorTable;
    selected?: boolean;
    onClick?: (table: FloorTable) => void;
    className?: string;
}

export function TableTile({ table, selected = false, onClick, className }: TableTileProps) {
    const meta = TABLE_STATE_META[table.state];
    const label = table.statusLabel ?? meta.label;

    return (
        <button
            type="button"
            aria-label={`${table.name}, ${label}`}
            aria-pressed={selected || undefined}
            onClick={() => onClick?.(table)}
            className={cx(
                'flex min-h-[78px] cursor-pointer flex-col justify-between rounded-2xl border-[3px] p-2 text-left font-sans transition-shadow focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2 sm:min-h-[96px]',
                meta.tileClass,
                selected && 'shadow-[0_0_0_4px_#16202F]',
                className,
            )}
        >
            <span className="font-display text-lg leading-none font-black text-ink sm:text-[22px]">{table.name}</span>
            <span className="text-[11px] leading-[1.3] font-semibold">
                {label}
                {table.detail && (
                    <>
                        <br />
                        <span className="font-normal">{table.detail}</span>
                    </>
                )}
            </span>
        </button>
    );
}

interface FloorMapProps {
    tables: FloorTable[];
    selectedId?: string;
    onSelect?: (table: FloorTable) => void;
    showLegend?: boolean;
    actions?: ReactNode;
    columns?: number;
    rows?: number;
    className?: string;
}

export function FloorMap({
    tables,
    selectedId,
    onSelect,
    showLegend = true,
    actions,
    columns = 6,
    rows = 7,
    className,
}: FloorMapProps) {
    const tableByCell = new Map(tables.map((table) => [table.cell.toLowerCase(), table]));
    const rowNumbers = Array.from({ length: rows }, (_, index) => rows - index);
    const columnLabels = Array.from({ length: columns }, (_, index) => String.fromCharCode(97 + index));

    return (
        <div className={cx('font-sans', className)}>
            {(showLegend || actions) && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                    {showLegend && (
                        <div className="flex flex-wrap gap-2">
                            {(Object.keys(TABLE_STATE_META) as TableState[]).map((state) => {
                                const meta = TABLE_STATE_META[state];
                                return (
                                    <span
                                        key={state}
                                        className={cx(
                                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-xs font-semibold whitespace-nowrap',
                                            meta.legendClass,
                                        )}
                                    >
                                        {meta.label}
                                    </span>
                                );
                            })}
                        </div>
                    )}
                    {actions}
                </div>
            )}

            <div className="overflow-x-auto pb-1">
                <div
                    className="grid min-w-[560px] gap-2"
                    style={{ gridTemplateColumns: `24px repeat(${columns}, minmax(0, 1fr))` }}
                >
                    {rowNumbers.map((rowNumber) => {
                        const isOutsideRow = rowNumber === rows;
                        return (
                            <FloorMapRow
                                key={rowNumber}
                                rowNumber={rowNumber}
                                isOutsideRow={isOutsideRow}
                                columns={columns}
                                tableByCell={tableByCell}
                                selectedId={selectedId}
                                onSelect={onSelect}
                            />
                        );
                    })}
                    <div />
                    {columnLabels.map((letter) => (
                        <div key={letter} className="text-center font-sans text-[13px] font-semibold text-[#4A5568]">
                            {letter}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

interface FloorMapRowProps {
    rowNumber: number;
    isOutsideRow: boolean;
    columns: number;
    tableByCell: Map<string, FloorTable>;
    selectedId?: string;
    onSelect?: (table: FloorTable) => void;
}

function FloorMapRow({ rowNumber, isOutsideRow, columns, tableByCell, selectedId, onSelect }: FloorMapRowProps) {
    return (
        <>
            <div className="flex items-center justify-center font-sans text-[13px] font-semibold text-[#4A5568]">
                {rowNumber}
            </div>
            {Array.from({ length: columns }, (_, columnIndex) => {
                const columnLetter = String.fromCharCode(97 + columnIndex);
                const cell = `${columnLetter}${rowNumber}`;
                const table = tableByCell.get(cell);
                return table ? (
                    <TableTile key={cell} table={table} selected={table.id === selectedId} onClick={onSelect} />
                ) : (
                    <div
                        key={cell}
                        aria-hidden="true"
                        className={cx(
                            'min-h-[78px] rounded-2xl border-[1.5px] border-dashed border-card-border sm:min-h-[96px]',
                            isOutsideRow && 'bg-[#F3F7EE]',
                        )}
                    />
                );
            })}
        </>
    );
}
