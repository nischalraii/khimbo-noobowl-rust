import { cx } from './classNames';

export interface ReceiptItem {
    quantity: number;
    name: string;
    detail?: string;
    amount: number;
}

export interface ReceiptDiscount {
    label: string;
    amount: number;
}

export interface ReceiptPayment {
    label: string;
    amount: number;
}

interface ReceiptCardProps {
    cafeName?: string;
    address?: string;
    pan?: string;
    phone?: string;
    logoUrl?: string;
    orderNumber: string;
    orderMeta: string;
    date: string;
    time: string;
    items: ReceiptItem[];
    subtotal: number;
    discounts?: ReceiptDiscount[];
    total: number;
    payments?: ReceiptPayment[];
    servedBy?: string;
    greeting?: string;
    className?: string;
}

export function ReceiptCard({
    cafeName = 'Khimbo Noobowl',
    address,
    pan,
    phone,
    logoUrl,
    orderNumber,
    orderMeta,
    date,
    time,
    items,
    subtotal,
    discounts = [],
    total,
    payments = [],
    servedBy,
    greeting = 'Slurp. Smile. Repeat.',
    className,
}: ReceiptCardProps) {
    return (
        <div className={cx('relative my-4 w-full max-w-[460px] font-display font-medium text-ink', className)}>
            <div className="relative border-x-[3px] border-ink bg-white px-[18px] pt-8 pb-6 sm:px-[30px] sm:pt-[30px] sm:pb-[26px]">
                <div
                    aria-hidden="true"
                    className="absolute -top-[14px] -right-[3px] -left-[3px] h-4"
                    style={{
                        background: 'radial-gradient(circle at 10px 0, #FFF7EE 9px, #fff 10px) repeat-x',
                        backgroundSize: '20px 16px',
                    }}
                />

                <div className="text-center">
                    <span className="inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-[#FFE2C2] text-[11px] font-bold text-[#8A3D00] sm:h-16 sm:w-16">
                        {logoUrl ? <img src={logoUrl} alt="" className="h-full w-full object-contain" /> : 'Kn'}
                    </span>
                    <h1 className="mt-2.5 mb-0 text-[26px] font-black sm:text-[28px]">{cafeName}</h1>
                    {(address || pan || phone) && (
                        <p className="mt-1 mb-0 text-[13px] leading-normal text-[#4A5568] sm:text-sm">
                            {address && (
                                <>
                                    {address}
                                    <br />
                                </>
                            )}
                            {pan && <>PAN: {pan}</>}
                            {pan && phone && ' · '}
                            {phone}
                        </p>
                    )}
                </div>

                <div className="mt-[18px] grid grid-cols-2 gap-x-2 gap-y-1.5 border-y-2 border-dashed border-[#9AA9C2] py-3 text-[13px] sm:text-[15px]">
                    <span>
                        Order <b>#{orderNumber}</b>
                    </span>
                    <span className="text-right">{orderMeta}</span>
                    <span>{date}</span>
                    <span className="text-right">{time}</span>
                </div>

                <table className="mt-2.5 w-full border-separate border-spacing-0 overflow-clip text-[13px] sm:text-[15px]">
                    <thead>
                        <tr>
                            <th
                                scope="col"
                                className="w-[12%] border-b border-[#D5DCE7] py-1.5 text-left text-[13px] font-bold text-[#4A5568]"
                            >
                                Qty
                            </th>
                            <th
                                scope="col"
                                className="w-[63%] border-b border-[#D5DCE7] py-1.5 text-left text-[13px] font-bold text-[#4A5568]"
                            >
                                Item
                            </th>
                            <th
                                scope="col"
                                className="w-[25%] border-b border-[#D5DCE7] py-1.5 text-right text-[13px] font-bold text-[#4A5568]"
                            >
                                Rs
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => (
                            <tr key={`${item.name}-${item.detail ?? ''}`}>
                                <td className="py-[7px] align-top">{item.quantity}</td>
                                <td className="py-[7px] align-top">
                                    {item.name}
                                    {item.detail && (
                                        <>
                                            <br />
                                            <span className="text-[13px] text-[#4A5568]">{item.detail}</span>
                                        </>
                                    )}
                                </td>
                                <td className="py-[7px] text-right align-top">{item.amount}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td className="border-t-2 border-dashed border-[#9AA9C2] pt-2.5" />
                            <td className="border-t-2 border-dashed border-[#9AA9C2] pt-2.5">Subtotal</td>
                            <td className="border-t-2 border-dashed border-[#9AA9C2] pt-2.5 text-right">{subtotal}</td>
                        </tr>
                        {discounts.map((discount) => (
                            <tr key={discount.label}>
                                <td />
                                <td className="py-[7px] align-top">{discount.label}</td>
                                <td className="py-[7px] text-right align-top">− {discount.amount}</td>
                            </tr>
                        ))}
                        <tr>
                            <td />
                            <td className="py-[7px] align-top text-lg font-black sm:text-xl">Total</td>
                            <td className="py-[7px] text-right align-top text-lg font-black sm:text-xl">{total}</td>
                        </tr>
                    </tfoot>
                </table>

                {(payments.length > 0 || servedBy) && (
                    <div className="mt-3 flex flex-col gap-1 border-t-2 border-dashed border-[#9AA9C2] pt-3 text-[13px] sm:text-[15px]">
                        {payments.map((payment) => (
                            <div key={payment.label} className="flex justify-between">
                                <span>{payment.label}</span>
                                <span>Rs {payment.amount}</span>
                            </div>
                        ))}
                        {servedBy && (
                            <div className="flex justify-between text-[#4A5568]">
                                <span>Served by</span>
                                <span>{servedBy}</span>
                            </div>
                        )}
                    </div>
                )}

                <p className="font-hand mt-4 mb-0 text-center text-[24px] text-blue">{greeting}</p>

                <div
                    aria-hidden="true"
                    className="absolute -right-[3px] -bottom-[14px] -left-[3px] h-4"
                    style={{
                        background: 'radial-gradient(circle at 10px 16px, #FFF7EE 9px, #fff 10px) repeat-x',
                        backgroundSize: '20px 16px',
                    }}
                />
            </div>
        </div>
    );
}
