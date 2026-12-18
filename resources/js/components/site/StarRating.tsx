import { cx } from './classNames';

interface StarRatingProps {
    value: number;
    onChange?: (value: number) => void;
    label?: string;
    className?: string;
}

export function StarRating({ value, onChange, label = 'Your rating', className }: StarRatingProps) {
    return (
        <div role="group" aria-label={label} className={cx('flex gap-2', className)}>
            {[1, 2, 3, 4, 5].map((star) => {
                const on = star <= value;
                return (
                    <button
                        key={star}
                        type="button"
                        aria-label={`${star} star${star > 1 ? 's' : ''}`}
                        aria-pressed={star === value}
                        onClick={() => onChange?.(star)}
                        className={cx(
                            'flex h-[50px] w-[50px] items-center justify-center rounded-[14px] border-[3px] border-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:h-14 sm:w-14',
                            on ? 'bg-[#FFE2C2]' : 'bg-white',
                        )}
                    >
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill={on ? '#F48F27' : 'none'}
                            stroke="#16202F"
                            strokeWidth="2"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            className="sm:h-[30px] sm:w-[30px]"
                        >
                            <path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.3l6.6-.8z" />
                        </svg>
                    </button>
                );
            })}
        </div>
    );
}
