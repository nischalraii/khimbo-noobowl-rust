import { useState } from 'react';
import type { ReactNode } from 'react';

import {
    BillCard,
    ChartCard,
    ConfirmDialog,
    DataTable,
    DataTableAction,
    DishStatusBadge,
    FloorMap,
    KitIcon,
    KitchenTicket,
    OrderStatusBadge,
    SplitEditor,
    StaffBadge,
    StaffBottomTabs,
    StaffButton,
    StaffDropdown,
    StaffIconButton,
    StaffInput,
    StaffNumberStepper,
    StaffSelect,
    StaffSidebar,
    StaffSwitch,
    StaffTextarea,
    Toast,
    formatRs,
    type BadgeTone,
    type CustomSplitPart,
    type DataTableColumn,
    type DishStatus,
    type FloorTable,
    type OrderStatus,
    type SplitMode,
    type SplitPart,
    type UnassignedSplitItem,
} from '../../components/kit';

function StaffKitSectionBlock({
    title,
    subtitle,
    children,
    note,
}: {
    title: string;
    subtitle?: string;
    children: ReactNode;
    note?: string;
}) {
    return (
        <section className="mt-9">
            <h3 className="font-display m-0 mb-3 border-b-[3px] border-dashed border-[#F2C9A0] pb-2 text-[26px] font-black">
                {title}
            </h3>
            {subtitle && <p className="mt-0 mb-3 font-sans text-sm text-[#466695]">{subtitle}</p>}
            {children}
            {note && <p className="mt-2.5 mb-0 font-sans text-[13px] leading-normal text-[#4A5568]">{note}</p>}
        </section>
    );
}

interface OrderRow {
    key: string;
    order: string;
    time: string;
    channel: string;
    channelTone: BadgeTone;
    guest: string;
    guestNote?: string;
    items: number;
    total: number;
    payment?: string;
    status: OrderStatus;
}

const orderRows: OrderRow[] = [
    {
        key: 'B14',
        order: '#B14',
        time: '2:44 PM',
        channel: 'Table QR',
        channelTone: 'blue',
        guest: 'Table 4 · round 2',
        items: 2,
        total: 330,
        status: 'waiting_acceptance',
    },
    {
        key: 'A27',
        order: '#A27',
        time: '2:41 PM',
        channel: 'Online',
        channelTone: 'orange',
        guest: 'Aarati · 98XXXXXXXX',
        guestNote: 'Pickup 3:00 PM',
        items: 4,
        total: 549,
        payment: 'Fonepay QR',
        status: 'waiting_payment',
    },
    {
        key: 'B12',
        order: '#B12',
        time: '2:05 PM',
        channel: 'Table QR',
        channelTone: 'blue',
        guest: 'Table 4 · round 1',
        items: 4,
        total: 640,
        status: 'served',
    },
    {
        key: 'C08',
        order: '#C08',
        time: '1:58 PM',
        channel: 'Staff',
        channelTone: 'neutral',
        guest: 'Table 7',
        items: 3,
        total: 470,
        status: 'in_kitchen',
    },
    {
        key: 'A25',
        order: '#A25',
        time: '1:30 PM',
        channel: 'Online',
        channelTone: 'orange',
        guest: 'Bikash',
        guestNote: 'Pickup 2:00 PM',
        items: 2,
        total: 360,
        payment: 'Fonepay QR',
        status: 'ready',
    },
    {
        key: 'C05',
        order: '#C05',
        time: '12:52 PM',
        channel: 'Staff',
        channelTone: 'neutral',
        guest: 'Table 2',
        items: 5,
        total: 1020,
        payment: 'Mixed',
        status: 'paid',
    },
    {
        key: 'A22',
        order: '#A22',
        time: '12:31 PM',
        channel: 'Online',
        channelTone: 'orange',
        guest: 'Prakash',
        items: 1,
        total: 200,
        status: 'expired',
    },
    {
        key: 'P03',
        order: '#P03',
        time: '11:20 AM',
        channel: 'Back-entered',
        channelTone: 'brown',
        guest: 'Table 5 (paper)',
        items: 3,
        total: 520,
        payment: 'Cash',
        status: 'paid',
    },
    {
        key: 'C02',
        order: '#C02',
        time: '11:12 AM',
        channel: 'Staff',
        channelTone: 'neutral',
        guest: 'Walk-in · Ram',
        items: 2,
        total: 240,
        payment: 'Cash',
        status: 'cancelled',
    },
];

const floorTables: FloorTable[] = [
    { id: 'O1', name: 'O1', cell: 'd7', state: 'food_ready', detail: '2 dishes', area: 'outside' },
    { id: 'O2', name: 'O2', cell: 'f7', state: 'free', area: 'outside' },
    { id: 'T3', name: 'T3', cell: 'a5', state: 'new_order', detail: '#B15 · accept' },
    { id: 'T7', name: 'T7', cell: 'c5', state: 'bill_unpaid', detail: 'Rs 1,240' },
    { id: 'T8', name: 'T8', cell: 'd5', state: 'occupied', detail: 'Rs 640 · 38 min' },
    { id: 'T9', name: 'T9', cell: 'e5', state: 'free' },
    { id: 'T10', name: 'T10', cell: 'f5', state: 'paid' },
    { id: 'T2', name: 'T2', cell: 'a3', state: 'occupied', detail: 'Rs 640 · 38 min' },
    { id: 'T4', name: 'T4', cell: 'd3', state: 'occupied', detail: 'Rs 640 · 38 min' },
    { id: 'T6', name: 'T6', cell: 'f3', state: 'free' },
    { id: 'T1', name: 'T1', cell: 'a1', state: 'free' },
    { id: 'T5', name: 'T5', cell: 'e1', state: 'food_ready', detail: '2 dishes' },
];

const chartPoints = [
    { label: 'Fri', cash: 9200, qr: 7100 },
    { label: 'Sat', cash: 12400, qr: 8900 },
    { label: 'Sun', cash: 14220, qr: 9860 },
    { label: 'Mon', cash: 9410, qr: 7330 },
    { label: 'Tue', cash: 8960, qr: 6920 },
    { label: 'Wed', cash: 10140, qr: 7810 },
    { label: 'Thu', cash: 5920, qr: 4770 },
];

const sidebarGroups = [
    {
        label: 'LIVE',
        items: [
            { id: 'today', label: 'Today', href: '#', icon: 'today' as const },
            { id: 'front', label: 'Front · orders', href: '#', icon: 'front' as const, badge: '3' },
            { id: 'kitchen', label: 'Kitchen screen', href: '#', icon: 'kitchen' as const },
            { id: 'floor', label: 'Floor map', href: '#', icon: 'floor' as const },
            { id: 'bills', label: 'Bills', href: '#', icon: 'bill' as const },
        ],
    },
    {
        label: 'MANAGE',
        items: [
            { id: 'menu', label: 'Menu', href: '#', icon: 'menu' as const },
            { id: 'discounts', label: 'Discounts', href: '#', icon: 'discount' as const },
            { id: 'homepage', label: 'Homepage', href: '#', icon: 'homepage' as const },
            { id: 'gallery', label: 'Gallery', href: '#', icon: 'gallery' as const },
            { id: 'tables', label: 'Tables and QR', href: '#', icon: 'tables' as const },
        ],
    },
    {
        label: 'OWNER',
        items: [
            { id: 'reports', label: 'Reports', href: '#', icon: 'reports' as const },
            { id: 'feedback', label: 'Feedback', href: '#', icon: 'feedback' as const },
            { id: 'staff', label: 'Staff', href: '#', icon: 'staff' as const },
            { id: 'log', label: 'Audit log', href: '#', icon: 'log' as const },
            { id: 'settings', label: 'Settings', href: '#', icon: 'settings' as const },
        ],
    },
];

export function StaffKitSection() {
    const [pressed] = useState(true);
    const [description, setDescription] = useState('Steamed dumplings with our house achar.');
    const [stepperValue, setStepperValue] = useState(15);
    const [table, setTable] = useState('t4');
    const [tableOpen, setTableOpen] = useState(true);
    const [switchOn, setSwitchOn] = useState(true);
    const [switchOff, setSwitchOff] = useState(false);
    const [soldOut, setSoldOut] = useState(true);
    const [compactOn, setCompactOn] = useState(false);
    const [selectedRows, setSelectedRows] = useState<Array<string | number>>(['A27']);
    const [selectedTable, setSelectedTable] = useState('T4');
    const [splitMode, setSplitMode] = useState<SplitMode>('dish');
    const [unassignedChecked, setUnassignedChecked] = useState<Record<string, boolean>>({});
    const [customParts, setCustomParts] = useState<CustomSplitPart[]>([
        { id: 'part-1', label: 'Part 1', value: '500' },
        { id: 'part-2', label: 'Part 2', value: '200' },
        { id: 'part-3', label: 'Part 3', value: '', highlighted: true },
    ]);

    const splitParts: SplitPart[] = [
        {
            id: 'part-1',
            label: 'Part 1',
            status: 'paid',
            statusLabel: 'Paid · Cash',
            items: ['2 × Momo · Buff', '1 × Tea · Milk (free)'],
            amount: 324,
        },
        {
            id: 'part-2',
            label: 'Part 2',
            status: 'unpaid',
            statusLabel: 'Unpaid',
            items: ['1 × Kothey Momo · Chicken', '1 × Iced Tea · Peach'],
            amount: 360,
            onTakePayment: () => undefined,
        },
    ];

    const unassigned: UnassignedSplitItem[] = [
        {
            id: 'laphing',
            label: '1 × Laphing · Mix + Jhol',
            amount: 90,
            checked: Boolean(unassignedChecked.laphing),
            onCheckedChange: (checked) => setUnassignedChecked((current) => ({ ...current, laphing: checked })),
        },
        {
            id: 'tea',
            label: '1 × Tea · Milk',
            amount: 32,
            checked: Boolean(unassignedChecked.tea),
            onCheckedChange: (checked) => setUnassignedChecked((current) => ({ ...current, tea: checked })),
        },
    ];

    const orderColumns: DataTableColumn<OrderRow>[] = [
        {
            key: 'order',
            header: 'Order',
            width: '8%',
            render: (row) => <b>{row.order}</b>,
        },
        { key: 'time', header: 'Time', width: '8%', render: (row) => row.time },
        {
            key: 'channel',
            header: 'Channel',
            width: '11%',
            render: (row) => (
                <StaffBadge
                    tone={
                        row.channelTone === 'brown'
                            ? 'brown'
                            : row.channelTone === 'orange'
                              ? 'orange'
                              : row.channelTone === 'blue'
                                ? 'blue'
                                : 'neutral'
                    }
                >
                    {row.channel}
                </StaffBadge>
            ),
        },
        {
            key: 'guest',
            header: 'Table / guest',
            width: '13%',
            render: (row) => (
                <span>
                    {row.guest}
                    {row.guestNote && (
                        <>
                            <br />
                            <span className="text-xs text-[#4A5568]">{row.guestNote}</span>
                        </>
                    )}
                </span>
            ),
        },
        { key: 'items', header: 'Items', align: 'right', width: '6%', render: (row) => row.items },
        {
            key: 'total',
            header: 'Total',
            align: 'right',
            width: '9%',
            render: (row) => formatRs(row.total),
        },
        {
            key: 'payment',
            header: 'Payment',
            width: '10%',
            render: (row) =>
                row.payment ? (
                    <StaffBadge tone={row.payment === 'Cash' ? 'success' : row.payment === 'Mixed' ? 'orange' : 'blue'}>
                        {row.payment}
                    </StaffBadge>
                ) : (
                    <span className="text-[#9CA3AF]">—</span>
                ),
        },
        {
            key: 'status',
            header: 'Status',
            width: '18%',
            render: (row) => <OrderStatusBadge status={row.status} />,
        },
        {
            key: 'actions',
            header: '',
            align: 'right',
            render: (row) => {
                if (row.status === 'waiting_acceptance') {
                    return (
                        <div className="flex justify-end gap-1.5">
                            <StaffButton variant="danger" className="px-3 text-xs">
                                Reject
                            </StaffButton>
                            <StaffButton className="px-3 text-xs">Accept</StaffButton>
                        </div>
                    );
                }
                if (row.status === 'waiting_payment') {
                    return (
                        <div className="flex justify-end">
                            <StaffButton variant="blue" className="px-3 text-xs">
                                Check payment
                            </StaffButton>
                        </div>
                    );
                }
                return (
                    <div className="flex justify-end gap-1">
                        <DataTableAction label="View" icon="eye" />
                        {row.status !== 'cancelled' && row.status !== 'expired' && (
                            <DataTableAction label="More" icon="more" />
                        )}
                    </div>
                );
            },
        },
    ];

    const renderOrderCard = (row: OrderRow) => {
        const isNewOrder = row.status === 'waiting_acceptance';
        return (
            <div
                className={
                    isNewOrder
                        ? 'rounded-[18px] border-2 border-orange bg-white p-3.5 font-sans shadow-[0_6px_0_#FFE2C2]'
                        : 'rounded-[18px] border-2 border-card-border bg-white p-3.5 font-sans'
                }
            >
                <div className="flex items-center justify-between gap-2">
                    <b className="font-display text-2xl leading-none">{row.order}</b>
                    <OrderStatusBadge status={row.status} />
                </div>
                <p className="mt-1 mb-0 text-sm">
                    {row.guest} · {row.items} items · {formatRs(row.total)}
                </p>
                <p className="mt-0.5 mb-0 text-xs text-[#4A5568]">
                    <StaffBadge
                        tone={
                            row.channelTone === 'brown'
                                ? 'brown'
                                : row.channelTone === 'orange'
                                  ? 'orange'
                                  : row.channelTone === 'blue'
                                    ? 'blue'
                                    : 'neutral'
                        }
                    >
                        {row.channel}
                    </StaffBadge>{' '}
                    {row.time}
                    {row.guestNote && ` · ${row.guestNote}`}
                </p>
                {isNewOrder && (
                    <div className="mt-2.5 flex gap-2">
                        <StaffButton variant="danger" fullWidth>
                            Reject
                        </StaffButton>
                        <StaffButton fullWidth className="flex-[2]">
                            Accept
                        </StaffButton>
                    </div>
                )}
                {row.status === 'waiting_payment' && (
                    <StaffButton variant="blue" fullWidth className="mt-2.5">
                        Check payment
                    </StaffButton>
                )}
            </div>
        );
    };

    const orderStatuses: OrderStatus[] = [
        'waiting_acceptance',
        'waiting_payment',
        'in_kitchen',
        'ready',
        'served',
        'paid',
        'cancelled',
        'expired',
    ];
    const dishStatuses: DishStatus[] = ['new', 'preparing', 'ready', 'served', 'removed'];

    return (
        <section className="mt-20 border-t-[3px] border-dashed border-[#F2C9A0] pt-10 font-sans">
            <header>
                <p className="font-hand m-0 text-xl text-blue sm:text-[26px]">Storybook kitchen · admin and staff</p>
                <h2 className="font-display m-0 text-4xl leading-tight font-black sm:text-5xl">Staff components</h2>
                <p className="mt-2 mb-0 text-sm leading-normal text-[#4A5568] sm:text-[15px]">
                    Calmer kit for the owner, front staff and kitchen. Lexend body, Grandstander headings, 44 px buttons
                    with a 4 px darker bottom edge.
                </p>
            </header>

            <StaffKitSectionBlock
                title="Buttons · variants and states"
                note="One primary per screen area. Danger actions that lose data always open a confirm dialog."
            >
                <div className="grid gap-3">
                    {[
                        { label: 'Primary', variant: 'primary' as const, hint: 'Accept, Confirm payment, Save' },
                        { label: 'Blue', variant: 'blue' as const, hint: 'Add order, Go to bill' },
                        { label: 'Secondary', variant: 'secondary' as const, hint: 'Cancel, Back, Filters' },
                        { label: 'Ghost', variant: 'ghost' as const, hint: 'View, Edit inline' },
                        { label: 'Danger', variant: 'danger' as const, hint: 'Reject, Cancel order, Delete' },
                        { label: 'Success', variant: 'success' as const, hint: 'Mark Ready, Mark paid' },
                    ].map((row) => (
                        <div
                            key={row.variant}
                            className="flex flex-wrap items-center gap-3 rounded-[18px] border-2 border-card-border bg-white p-3.5"
                        >
                            <div className="w-[200px] shrink-0">
                                <b className="block text-sm">{row.label}</b>
                                <span className="text-xs text-[#4A5568]">{row.hint}</span>
                            </div>
                            <StaffButton variant={row.variant}>{row.label}</StaffButton>
                            <StaffButton variant={row.variant} pressed={pressed}>
                                Pressed
                            </StaffButton>
                            <StaffButton variant={row.variant} disabled>
                                Disabled
                            </StaffButton>
                            <StaffButton variant={row.variant} loading loadingLabel="Saving">
                                {row.label}
                            </StaffButton>
                        </div>
                    ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                    <StaffButton size="large" className="px-6">
                        Large 56 · kitchen, billing
                    </StaffButton>
                    <StaffButton icon={<KitIcon name="plus" size={18} />}>New order</StaffButton>
                    <StaffButton variant="blue">
                        Go to bill
                        <KitIcon name="chevron-right" size={18} />
                    </StaffButton>
                    <StaffIconButton label="Edit">
                        <KitIcon name="edit" size={18} />
                    </StaffIconButton>
                    <StaffIconButton label="More actions" variant="ghost">
                        <KitIcon name="more" size={20} />
                    </StaffIconButton>
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Inputs">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <StaffInput label="Default" placeholder="Dish name" helper="Helper text sits here." />
                    <StaffInput label="Focused" defaultValue="Kothey Momo" />
                    <StaffInput
                        label="Error"
                        defaultValue="-20"
                        error="Price must be more than 0"
                        inputMode="numeric"
                    />
                    <StaffInput label="Disabled" defaultValue="#A27" disabled />
                    <StaffInput
                        label="Search"
                        placeholder="Search orders, dishes"
                        leadingIcon={<KitIcon name="search" size={20} />}
                    />
                    <StaffInput label="Money" prefix="Rs" defaultValue="180" inputMode="numeric" />
                    <StaffInput label="Phone" prefix="+977" defaultValue="9800000000" inputMode="tel" />
                    <StaffInput label="Password" type="password" defaultValue="secret12" togglePassword />
                    <div className="sm:col-span-2">
                        <StaffTextarea
                            label="Text area with count"
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            maxLength={140}
                            showCount
                            rows={3}
                        />
                    </div>
                    <StaffNumberStepper
                        label="Number stepper"
                        value={stepperValue}
                        onChange={setStepperValue}
                        min={1}
                        max={60}
                        suffix="minutes"
                    />
                    <StaffInput label="Price" prefix="Rs" placeholder="0" inputMode="numeric" />
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Selects and pickers">
                <div className="grid min-h-[300px] items-start gap-6 lg:grid-cols-3">
                    <StaffSelect
                        label="Role"
                        defaultValue="front"
                        helper="Front: orders, tables, billing. Kitchen: kitchen screen, sold-out."
                    >
                        <option value="front">Front staff</option>
                        <option value="kitchen">Kitchen</option>
                        <option value="admin">Admin</option>
                    </StaffSelect>
                    <StaffDropdown
                        label="Select (open)"
                        value={table}
                        onChange={setTable}
                        open={tableOpen}
                        onOpenChange={setTableOpen}
                        options={[
                            { value: 't3', label: 'Table 3', badge: <StaffBadge>Free</StaffBadge> },
                            { value: 't4', label: 'Table 4', badge: <StaffBadge>Free</StaffBadge> },
                            {
                                value: 't5',
                                label: 'Table 5',
                                badge: <StaffBadge tone="blue">Occupied</StaffBadge>,
                            },
                            { value: 'o1', label: 'Outside 1 (disabled)', disabled: true },
                        ]}
                    />
                    <div>
                        <p className="mb-1.5 block font-sans text-sm font-semibold text-ink">Date range</p>
                        <div className="flex min-h-11 items-center gap-2.5 rounded-xl border-2 border-blue bg-white px-3.5 text-[15px]">
                            <KitIcon name="calendar" size={18} />1 Dec – 18 Dec 2026
                        </div>
                        <p className="mt-2.5 mb-1.5 block font-sans text-sm font-semibold text-ink">Days of week</p>
                        <div className="flex gap-1.5">
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                                <span
                                    key={`${day}-${index}`}
                                    className={
                                        index === 0
                                            ? 'inline-flex h-9 w-9 items-center justify-center rounded-full bg-blue font-sans text-xs font-semibold text-white'
                                            : 'inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F1EEEA] font-sans text-xs font-semibold text-ink'
                                    }
                                >
                                    {day}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Toggles">
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-3 rounded-[18px] border-2 border-card-border bg-white p-4">
                        <div className="flex min-h-11 items-center justify-between gap-4">
                            <span>Switch · on</span>
                            <StaffSwitch checked={switchOn} onChange={setSwitchOn} label="On" />
                        </div>
                        <div className="flex min-h-11 items-center justify-between gap-4">
                            <span>Switch · off</span>
                            <StaffSwitch checked={switchOff} onChange={setSwitchOff} label="Off" />
                        </div>
                        <div className="flex min-h-11 items-center justify-between gap-4 text-[#9CA3AF]">
                            <span>Switch · disabled</span>
                            <StaffSwitch checked={false} onChange={() => undefined} label="Disabled" disabled />
                        </div>
                        <div className="flex min-h-11 items-center justify-between gap-4 rounded-xl bg-[#FDECEA] px-2.5 py-2">
                            <span className="font-semibold text-[#9B1C1C]">Sold out</span>
                            <StaffSwitch checked={soldOut} onChange={setSoldOut} label="Sold out" tone="danger" />
                        </div>
                    </div>
                    <div className="flex flex-col gap-3 rounded-[18px] border-2 border-card-border bg-white p-4">
                        <div className="flex min-h-11 items-center justify-between gap-4">
                            <span>Compact switch (table row)</span>
                            <StaffSwitch
                                checked={compactOn}
                                onChange={setCompactOn}
                                label="Shown on menu"
                                size="compact"
                            />
                        </div>
                        <div className="flex min-h-11 items-center justify-between gap-4">
                            <span>Sold out · compact</span>
                            <StaffSwitch
                                checked
                                label="Momo Pork sold out"
                                tone="danger"
                                size="compact"
                                onChange={() => undefined}
                            />
                        </div>
                        <p className="m-0 text-[13px] leading-normal text-[#4A5568]">
                            Switches are 56 × 32 on forms and 44 × 26 inside table rows. The sold-out switch turns red
                            when on.
                        </p>
                    </div>
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Status badges">
                <div className="rounded-[18px] border-2 border-card-border bg-white px-5">
                    <div className="grid gap-4 border-b border-[#F1EEEA] py-3.5 md:grid-cols-[220px_1fr] md:items-center">
                        <b className="text-sm">Order state</b>
                        <div className="flex flex-wrap gap-2.5">
                            {orderStatuses.map((status) => (
                                <OrderStatusBadge key={status} status={status} />
                            ))}
                        </div>
                    </div>
                    <div className="grid gap-4 border-b border-[#F1EEEA] py-3.5 md:grid-cols-[220px_1fr] md:items-center">
                        <b className="text-sm">Dish state (kitchen)</b>
                        <div className="flex flex-wrap gap-2.5">
                            {dishStatuses.map((status) => (
                                <DishStatusBadge key={status} status={status} />
                            ))}
                        </div>
                    </div>
                    <div className="grid gap-4 py-3.5 md:grid-cols-[220px_1fr] md:items-center">
                        <b className="text-sm">Channel, payment and role tags</b>
                        <div className="flex flex-wrap gap-2.5">
                            <StaffBadge tone="blue">Table QR</StaffBadge>
                            <StaffBadge tone="orange">Online</StaffBadge>
                            <StaffBadge tone="neutral">Staff</StaffBadge>
                            <StaffBadge tone="brown">Back-entered</StaffBadge>
                            <StaffBadge tone="success">Cash</StaffBadge>
                            <StaffBadge tone="blue">Fonepay QR</StaffBadge>
                            <StaffBadge tone="orange">Mixed</StaffBadge>
                            <StaffBadge tone="danger">Unpaid</StaffBadge>
                            <StaffBadge tone="ink">Admin</StaffBadge>
                            <StaffBadge tone="blue">Front</StaffBadge>
                            <StaffBadge tone="orange">Kitchen</StaffBadge>
                            <StaffBadge tone="neutral">Disabled</StaffBadge>
                        </div>
                    </div>
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Data table and phone cards">
                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="min-w-0">
                        <p className="mt-0 mb-2 font-sans text-[13px] font-semibold tracking-[1px] text-blue uppercase">
                            Desktop table
                        </p>
                        <DataTable
                            caption="Orders"
                            columns={orderColumns}
                            rows={orderRows}
                            rowKey={(row) => row.key}
                            selectable
                            selectedKeys={selectedRows}
                            onSelectionChange={setSelectedRows}
                            renderMobileCard={renderOrderCard}
                        />
                    </div>
                    <div>
                        <p className="mt-0 mb-2 font-sans text-[13px] font-semibold tracking-[1px] text-blue uppercase">
                            Phone card view
                        </p>
                        <DataTable
                            caption="Orders phone cards"
                            columns={orderColumns}
                            rows={orderRows}
                            rowKey={(row) => row.key}
                            renderMobileCard={renderOrderCard}
                            view="cards"
                        />
                    </div>
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock
                title="Floor map"
                note="Row 7 (top, green tint) is outside. a1 is bottom-left. Selected table has an ink ring."
            >
                <FloorMap
                    tables={floorTables}
                    selectedId={selectedTable}
                    onSelect={(table) => setSelectedTable(table.id)}
                    actions={
                        <StaffButton variant="secondary" icon={<KitIcon name="edit" size={18} />}>
                            Edit layout
                        </StaffButton>
                    }
                />
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Kitchen tickets" subtitle="56 px buttons, readable at arm's length">
                <div className="grid items-start gap-5 lg:grid-cols-3">
                    <KitchenTicket
                        orderNumber="B14"
                        tableLabel="Table 4"
                        round={2}
                        age="4 min"
                        items={[
                            {
                                id: 'kothey',
                                quantity: 1,
                                name: 'Kothey Momo',
                                variant: 'Chicken',
                                status: 'preparing',
                            },
                            {
                                id: 'tea',
                                quantity: 2,
                                name: 'Tea',
                                variant: 'Milk',
                                note: 'less sugar',
                                status: 'new',
                            },
                            { id: 'chatpate', quantity: 1, name: 'Chatpate', status: 'removed' },
                        ]}
                    />
                    <KitchenTicket
                        orderNumber="A27"
                        tableLabel="Takeaway · Aarati"
                        variant="takeaway"
                        pickupAt="3:00 PM"
                        items={[
                            {
                                id: 'momo',
                                quantity: 2,
                                name: 'Momo',
                                variant: 'Buff',
                                note: 'less oil please',
                                status: 'ready',
                            },
                            {
                                id: 'laphing',
                                quantity: 1,
                                name: 'Laphing',
                                variant: 'Mix + Jhol',
                                status: 'preparing',
                            },
                            {
                                id: 'iced-tea',
                                quantity: 1,
                                name: 'Iced Tea',
                                variant: 'Peach',
                                status: 'new',
                            },
                        ]}
                    />
                    <KitchenTicket
                        orderNumber="C09"
                        tableLabel="Table 8"
                        variant="cancelled"
                        cancelMessage="Stop cooking. Cancelled by Sita at 2:51 PM."
                        onClearCancelled={() => undefined}
                    />
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Bill and split editor shells">
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,560px)_minmax(0,1fr)]">
                    <BillCard
                        title="Bill · Table 4"
                        meta="Orders #B12, #B14 · opened 2:00 PM"
                        lines={[
                            { id: 'momo', quantity: 2, name: 'Momo', detail: 'Buff', amount: 360 },
                            { id: 'laphing', quantity: 1, name: 'Laphing', detail: 'Mix + Jhol', amount: 100 },
                            { id: 'kothey', quantity: 1, name: 'Kothey Momo', detail: 'Chicken', amount: 250 },
                            { id: 'tea', quantity: 2, name: 'Tea', detail: 'Milk', badge: '1 free', amount: 80 },
                            { id: 'iced-tea', quantity: 1, name: 'Iced Tea', detail: 'Peach', amount: 150 },
                        ]}
                        subtotal={940}
                        adjustments={[
                            {
                                id: 'sunday',
                                label: 'Sunday 10% off (auto, by order time)',
                                amount: 94,
                                tone: 'success',
                            },
                            {
                                id: 'stamp',
                                label: 'Free Tea · Milk (stamp card) · by Sita',
                                amount: 40,
                                tone: 'amber',
                                onRemove: () => undefined,
                            },
                        ]}
                        onlinePaid={0}
                        total={806}
                        onMove={() => undefined}
                        onAddDiscount={() => undefined}
                        onSplit={() => undefined}
                        onTakePayment={() => undefined}
                    />
                    <div className="rounded-[18px] border-2 border-card-border bg-white p-5 text-sm leading-normal text-[#4A5568]">
                        <p className="m-0">
                            The bill shell lists lines with their copied name and price snapshots, then subtotal,
                            automatic and manual discounts, online payments and the amount to collect. All totals come
                            from the Pricing service.
                        </p>
                        <p className="mt-2 mb-0">
                            Split editor supports by dish, equally and custom amounts. Parts pick their own payment
                            method, and unassigned items can be turned into a new part.
                        </p>
                    </div>
                </div>

                <div className="mt-5">
                    <SplitEditor
                        title="Split Rs 806 · Table 4"
                        mode={splitMode}
                        onModeChange={setSplitMode}
                        parts={splitParts}
                        unassigned={unassigned}
                        onNewPartFromTicked={() => undefined}
                        people={3}
                        onPeopleChange={() => undefined}
                        shares={[
                            { label: 'Person 1', amount: 269 },
                            { label: 'Person 2', amount: 269 },
                            { label: 'Person 3', amount: 268 },
                        ]}
                        customParts={customParts}
                        onAddCustomPart={() =>
                            setCustomParts((current) => [
                                ...current,
                                {
                                    id: `part-${current.length + 1}`,
                                    label: `Part ${current.length + 1}`,
                                    value: '',
                                },
                            ])
                        }
                        leftToAssign={106}
                    />
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Chart card">
                <ChartCard
                    title="Sales · last 7 days"
                    points={chartPoints}
                    action={
                        <a href="#" className="font-semibold text-[#2F4A72]">
                            Table view
                        </a>
                    }
                    note="Chart colors: cash #D9731A, QR/online #3567B0 (checked for color-blind separation and 3:1 contrast on white). Stacked, 2 px gap, 4 px rounded top, hover tooltip per bar."
                />
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Sidebar and bottom-tab shells">
                <div className="flex flex-wrap items-start gap-7">
                    <div className="h-[680px] max-w-full overflow-x-auto overflow-y-hidden rounded-[20px] border-2 border-ink">
                        <StaffSidebar
                            groups={sidebarGroups}
                            activeId="today"
                            user={{ name: 'Nischal Rai', role: 'Admin', initials: 'NR' }}
                            className="h-full"
                        />
                    </div>
                    <div className="flex h-[680px] w-full max-w-[360px] flex-col overflow-hidden rounded-[32px] border-2 border-ink bg-cream">
                        <div className="flex items-center gap-2.5 bg-ink px-4 py-3.5 text-white">
                            <span className="font-display flex-1 text-xl font-black">Front</span>
                            <StaffBadge tone="success">Live</StaffBadge>
                            <StaffIconButton label="Sound on" variant="ghost" className="text-white">
                                <KitIcon name="volume" size={20} />
                            </StaffIconButton>
                        </div>
                        <div className="flex gap-1 border-b-2 border-card-border bg-white px-3 py-2.5 text-[13px]">
                            <StaffBadge tone="ink" className="px-2.5 py-2">
                                Incoming 3
                            </StaffBadge>
                            <StaffBadge className="px-2.5 py-2">Payments 1</StaffBadge>
                            <StaffBadge className="px-2.5 py-2">Ready 3</StaffBadge>
                        </div>
                        <div className="flex flex-1 flex-col gap-2.5 overflow-hidden p-3">
                            <div className="rounded-[18px] border-[3px] border-orange bg-white p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <b className="font-display text-[22px] leading-none">#B15</b>
                                    <StaffBadge tone="orange">Accept?</StaffBadge>
                                </div>
                                <p className="mt-1 mb-0 text-[13px]">Table 3 · 5 items · Rs 720</p>
                                <div className="mt-2 flex gap-1.5">
                                    <StaffButton variant="danger" fullWidth>
                                        Reject
                                    </StaffButton>
                                    <StaffButton fullWidth className="flex-[2]">
                                        Accept
                                    </StaffButton>
                                </div>
                            </div>
                            <div className="rounded-[18px] border-2 border-card-border bg-white p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <b className="font-display text-[22px] leading-none">#B14</b>
                                    <StaffBadge tone="orange">Accept?</StaffBadge>
                                </div>
                                <p className="mt-1 mb-0 text-[13px]">Table 4 · 2 items · Rs 330</p>
                            </div>
                        </div>
                        <StaffBottomTabs
                            activeId="front"
                            items={[
                                { id: 'front', label: 'Front', href: '#', icon: 'front' },
                                { id: 'floor', label: 'Floor', href: '#', icon: 'floor' },
                                { id: 'kitchen', label: 'Kitchen', href: '#', icon: 'kitchen' },
                                { id: 'bills', label: 'Bills', href: '#', icon: 'bill' },
                                { id: 'more', label: 'More', href: '#', icon: 'more' },
                            ]}
                        />
                    </div>
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Toasts">
                <div className="flex flex-wrap items-start gap-4">
                    <Toast
                        variant="order"
                        title="New QR order #B14"
                        description="Table 4 · 2 items · just now"
                        actionLabel="Open"
                    />
                    <Toast variant="success" title="Momo · Pork marked sold out" actionLabel="Undo" />
                    <Toast variant="error" title="Couldn't save." description="Try again." />
                </div>
            </StaffKitSectionBlock>

            <StaffKitSectionBlock title="Confirm dialog">
                <div className="rounded-[18px] bg-[#5B544E] p-4 sm:p-8">
                    <div className="mx-auto max-w-[440px]">
                        <ConfirmDialog
                            open
                            inline
                            tone="danger"
                            title="Cancel order #A27?"
                            description="The kitchen sees it as cancelled. Paid online: Rs 549, and it won't be refunded."
                            confirmLabel="Cancel order"
                            cancelLabel="Keep order"
                            onConfirm={() => undefined}
                            onCancel={() => undefined}
                        >
                            <StaffSelect label="Reason (optional)" defaultValue="changed-mind">
                                <option value="changed-mind">Customer changed mind</option>
                                <option value="prank">Prank or duplicate</option>
                                <option value="wrong-table">Wrong table</option>
                                <option value="sold-out">Sold out</option>
                                <option value="other">Other</option>
                            </StaffSelect>
                        </ConfirmDialog>
                    </div>
                </div>
            </StaffKitSectionBlock>
        </section>
    );
}
