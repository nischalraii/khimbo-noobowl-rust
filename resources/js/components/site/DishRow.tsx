import { cx } from './classNames';
import { Tag, type DishTag } from './Tag';

export interface DishVariant {
    id?: string;
    name: string;
    price: number;
    soldOut?: boolean;
}

interface DishRowProps {
    name: string;
    description?: string;
    tags?: DishTag[];
    price?: number;
    variants?: DishVariant[];
    soldOut?: boolean;
    photo?: string;
    tone?: 'peach' | 'sky';
    initials?: string;
    onAdd?: () => void;
    className?: string;
}

function getInitials(name: string) {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return '';
    if (words.length === 1) return words[0].slice(0, 2);
    return `${words[0][0]}${words[1][0]}`;
}

export function DishRow({
    name,
    description,
    tags = [],
    price,
    variants = [],
    soldOut = false,
    photo,
    tone = 'peach',
    initials,
    onAdd,
    className,
}: DishRowProps) {
    const tileTone = soldOut
        ? 'bg-[#EDEDED] text-[#6B7280]'
        : tone === 'sky'
          ? 'bg-[#DCE6F4] text-[#2F4A72]'
          : 'bg-[#FFE2C2] text-[#8A3D00]';

    return (
        <article
            className={cx(
                'flex gap-3 rounded-[18px] border-[2.5px] border-ink bg-white p-3 font-display font-medium text-ink sm:gap-3.5 sm:rounded-[20px] sm:border-[3px] sm:p-3.5',
                soldOut && 'opacity-55',
                className,
            )}
        >
            <div
                className={cx(
                    'flex h-14 w-14 flex-none items-center justify-center overflow-hidden rounded-[14px] text-xl font-black sm:h-[76px] sm:w-[76px] sm:rounded-2xl sm:text-[26px]',
                    tileTone,
                )}
            >
                {photo ? (
                    <img src={photo} alt={name} className="h-full w-full object-cover" />
                ) : (
                    (initials ?? getInitials(name))
                )}
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="m-0 mr-1 text-[17px] font-black sm:mr-1.5 sm:text-xl">{name}</h3>
                    {tags.map((tag) => (
                        <Tag key={tag} tag={tag} />
                    ))}
                </div>

                {description && (
                    <p className="mt-[3px] mb-0 text-[13px] leading-[1.35] text-[#4A5568] sm:mt-1 sm:text-sm sm:leading-[1.4]">
                        {description}
                    </p>
                )}

                {variants.length > 0 ? (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 sm:mt-2">
                        {variants.map((variant) => (
                            <span
                                key={variant.id ?? variant.name}
                                className={cx(
                                    'rounded-[10px] px-[9px] py-1 text-xs font-bold sm:px-2.5 sm:py-[5px] sm:text-sm',
                                    variant.soldOut
                                        ? 'border-[1.5px] border-[#E0D8CE] bg-[#F1EEEA] text-[#5B5B5B] line-through'
                                        : 'border-[1.5px] border-[#F2C9A0] bg-[#FFF3E3] text-ink',
                                )}
                            >
                                {variant.name} {variant.price}
                            </span>
                        ))}
                    </div>
                ) : (
                    price !== undefined && (
                        <p className="mt-1 mb-0 text-[17px] font-black text-blue sm:mt-1.5 sm:text-xl">Rs {price}</p>
                    )
                )}
            </div>

            {!soldOut && (
                <button
                    type="button"
                    aria-label={`Add ${name}`}
                    onClick={onAdd}
                    className="flex h-11 w-11 flex-none items-center justify-center self-center rounded-[14px] border-b-4 border-orange-edge bg-orange focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:h-12 sm:w-12"
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16202F"
                        strokeWidth="3"
                        strokeLinecap="round"
                        aria-hidden="true"
                        className="sm:h-5 sm:w-5"
                    >
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                </button>
            )}

            {soldOut && (
                <span className="hidden self-center text-[13px] font-bold text-[#4A5568] sm:inline">Back soon</span>
            )}
        </article>
    );
}
