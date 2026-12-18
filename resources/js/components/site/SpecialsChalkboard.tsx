import type { ReactNode } from 'react';

import { cx } from './classNames';

export interface SpecialItem {
    id?: string;
    name: string;
    price: number;
    note?: string;
    href?: string;
    onSelect?: () => void;
}

interface SpecialsChalkboardProps {
    title: string;
    items: SpecialItem[];
    footer?: ReactNode;
    className?: string;
}

export function SpecialsChalkboard({ title, items, footer, className }: SpecialsChalkboardProps) {
    return (
        <section
            className={cx(
                'rounded-[20px] border-[8px] border-wood bg-chalkboard p-4 font-display font-medium text-[#F4F1EA] sm:rounded-xl sm:border-[12px] sm:px-[34px] sm:py-[30px] sm:shadow-[0_14px_0_rgba(22,32,47,0.25)]',
                className,
            )}
        >
            <p className="font-hand m-0 text-[26px] text-[#FFC48A] sm:text-center sm:text-[36px]">{title}</p>

            <div className="mt-2.5 sm:mt-[18px]">
                {items.map((item) => {
                    const rowClasses =
                        'flex min-h-11 w-full items-center justify-between gap-2.5 border-b-2 border-dashed border-[#46587A] py-2 text-left font-display text-base text-[#F4F1EA] no-underline last:border-b-0 sm:items-baseline sm:justify-start sm:border-b-0 sm:py-0 sm:font-hand sm:text-[30px]';
                    const content = (
                        <>
                            <span className="font-bold sm:font-normal">{item.name}</span>
                            <span className="hidden flex-1 border-b-[3px] border-dotted border-[#8FA3C4] sm:block" />
                            <span className="font-hand text-xl text-[#F4F1EA] sm:text-[30px]">Rs {item.price}</span>
                        </>
                    );

                    return (
                        <div key={item.id ?? item.name}>
                            {item.href ? (
                                <a href={item.href} className={rowClasses}>
                                    {content}
                                </a>
                            ) : item.onSelect ? (
                                <button
                                    type="button"
                                    onClick={item.onSelect}
                                    className={cx(
                                        rowClasses,
                                        'cursor-pointer border-x-0 border-t-0 bg-transparent p-0',
                                    )}
                                >
                                    {content}
                                </button>
                            ) : (
                                <div className={rowClasses}>{content}</div>
                            )}
                            {item.note && (
                                <p className="font-hand m-0 pb-2 text-[18px] text-[#C9D3E3] sm:ml-[18px] sm:pb-0 sm:text-[22px]">
                                    {item.note}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>

            {footer && <p className="font-hand mt-4 mb-0 text-right text-[22px] text-[#C9D3E3]">{footer}</p>}
        </section>
    );
}
