import type { ReactNode } from 'react';

import { cx } from './classNames';
import { formatRs } from './format';

export interface ChartPoint {
    label: string;
    cash: number;
    qr: number;
}

interface ChartCardProps {
    title: string;
    points: ChartPoint[];
    action?: ReactNode;
    note?: string;
    className?: string;
}

export function ChartCard({ title, points, action, note, className }: ChartCardProps) {
    const max = Math.max(...points.map((point) => point.cash + point.qr), 1);

    return (
        <div className={cx('rounded-[18px] border-2 border-card-border bg-white p-5 font-sans text-ink', className)}>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
                <h2 className="m-0 text-lg font-semibold">{title}</h2>
                <div className="flex flex-wrap items-center gap-3.5 text-[13px]">
                    <span className="flex items-center gap-1.5">
                        <span aria-hidden="true" className="h-3 w-3 rounded-[3px] bg-chart-cash" />
                        Cash
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span aria-hidden="true" className="h-3 w-3 rounded-[3px] bg-chart-qr" />
                        QR / online
                    </span>
                    {action}
                </div>
            </div>

            <div className="relative mt-[18px] pl-7">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-[22px] flex h-[180px] flex-col justify-between text-[11px] text-[#9CA3AF] sm:h-[220px]"
                >
                    <span className="border-t border-[#F1EEEA]">{Math.round(max / 1000)}k</span>
                    <span className="border-t border-[#F1EEEA]">{Math.round(max / 2000)}k</span>
                    <span className="border-t border-[#F1EEEA]">0k</span>
                </div>
                <div className="relative flex items-end gap-2">
                    {points.map((point) => {
                        const total = point.cash + point.qr;
                        const qrPercent = Math.round((point.qr / max) * 100);
                        const cashPercent = Math.round((point.cash / max) * 100);
                        return (
                            <div key={point.label} className="group relative flex flex-1 flex-col items-center gap-1.5">
                                <div
                                    tabIndex={0}
                                    role="img"
                                    aria-label={`${point.label}: cash ${formatRs(point.cash)}, QR or online ${formatRs(point.qr)}`}
                                    className="flex h-[180px] w-9 flex-col justify-end gap-0.5 rounded-t focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-ink sm:h-[220px]"
                                >
                                    <span className="block rounded-t bg-chart-qr" style={{ height: `${qrPercent}%` }} />
                                    <span className="block bg-chart-cash" style={{ height: `${cashPercent}%` }} />
                                </div>
                                <span className="text-xs text-[#4A5568]">{point.label}</span>
                                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-[10px] bg-ink px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg group-hover:block group-focus-within:block">
                                    <b>
                                        {point.label} · {formatRs(total)}
                                    </b>
                                    <br />
                                    <span className="text-[#F6B26B]">■</span> Cash {formatRs(point.cash)}
                                    <br />
                                    <span className="text-[#9DB3D3]">■</span> QR / online {formatRs(point.qr)}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            {note && <p className="mt-2.5 mb-0 text-[13px] leading-normal text-[#4A5568]">{note}</p>}
        </div>
    );
}
