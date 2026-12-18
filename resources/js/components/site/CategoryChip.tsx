import type { ReactNode } from 'react';

import { cx } from './classNames';

export type CategoryChipState = 'default' | 'selected' | 'active' | 'unavailable';

interface CategoryChipProps {
    children: ReactNode;
    state?: CategoryChipState;
    href?: string;
    onClick?: () => void;
    className?: string;
}

function chipClasses(state: CategoryChipState, className?: string) {
    return cx(
        'box-border inline-flex min-h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-[2.5px] px-3.5 font-display text-[15px] font-bold no-underline sm:px-4 sm:text-base',
        'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
        state === 'default' && 'border-ink bg-white text-ink',
        state === 'selected' && 'border-blue bg-blue text-white',
        state === 'active' && 'border-ink bg-ink text-white',
        state === 'unavailable' && 'cursor-not-allowed border-[#D1D5DB] bg-white text-[#6B7280] line-through',
        className,
    );
}

export function CategoryChip({ children, state = 'default', href, onClick, className }: CategoryChipProps) {
    if (href && state !== 'unavailable') {
        return (
            <a
                href={href}
                aria-current={state === 'active' ? 'page' : undefined}
                className={chipClasses(state, className)}
            >
                {children}
            </a>
        );
    }

    return (
        <button
            type="button"
            disabled={state === 'unavailable'}
            aria-pressed={state === 'selected' ? true : undefined}
            onClick={onClick}
            className={chipClasses(state, className)}
        >
            {children}
        </button>
    );
}
