import type { ReactNode } from 'react';

import { cx } from './classNames';

interface OutlinedCardProps {
    children: ReactNode;
    as?: 'div' | 'article' | 'section' | 'aside';
    className?: string;
}

export function OutlinedCard({ children, as: Component = 'div', className }: OutlinedCardProps) {
    return (
        <Component
            className={cx(
                'box-border rounded-[20px] border-[3px] border-ink bg-white font-display font-medium text-ink',
                className,
            )}
        >
            {children}
        </Component>
    );
}
