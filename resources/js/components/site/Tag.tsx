import type { ReactNode } from 'react';

import { cx } from './classNames';

export type DishTag = 'veg' | 'non-veg' | 'new' | 'bestseller' | 'sold-out';

const tagLabels: Record<DishTag, string> = {
    veg: 'VEG',
    'non-veg': 'NON-VEG',
    new: 'NEW',
    bestseller: 'BESTSELLER',
    'sold-out': 'SOLD OUT',
};

const tagStyles: Record<DishTag, string> = {
    veg: 'bg-[#E6F4EC] text-[#1E6B43]',
    'non-veg': 'bg-[#FDECEA] text-[#9B1C1C]',
    new: 'bg-[#DCE6F4] text-[#2F4A72]',
    bestseller: 'bg-[#FFE2C2] text-[#8A3D00]',
    'sold-out': 'bg-ink text-white',
};

interface TagProps {
    tag: DishTag;
    children?: ReactNode;
    className?: string;
}

export function Tag({ tag, children, className }: TagProps) {
    return (
        <span
            className={cx(
                'inline-flex items-center rounded-full px-[9px] py-[3px] font-display text-[11px] font-bold tracking-[0.5px] sm:px-2.5 sm:text-xs',
                tagStyles[tag],
                className,
            )}
        >
            {children ?? tagLabels[tag]}
        </span>
    );
}
