import { cx } from './classNames';

interface GalleryLightboxProps {
    open: boolean;
    onClose: () => void;
    onPrev?: () => void;
    onNext?: () => void;
    photo?: string;
    caption?: string;
    alt?: string;
    index: number;
    total: number;
    className?: string;
}

export function GalleryLightbox({
    open,
    onClose,
    onPrev,
    onNext,
    photo,
    caption,
    alt,
    index,
    total,
    className,
}: GalleryLightboxProps) {
    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={`Photo ${index} of ${total}`}
            className={cx('fixed inset-0 z-50 flex flex-col bg-ink font-display font-medium text-white', className)}
        >
            <div className="flex items-center justify-between px-4 py-[18px] sm:px-7 sm:pt-7">
                <span className="text-base font-bold">
                    {index} of {total}
                </span>
                <button
                    type="button"
                    aria-label="Close"
                    onClick={onClose}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-orange focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16202F"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                </button>
            </div>

            <div className="flex flex-1 items-center justify-center gap-2.5 px-3 pb-4 sm:gap-6 sm:px-7">
                <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={onPrev}
                    className="box-border flex h-12 w-12 flex-none items-center justify-center rounded-full border-b-[5px] border-orange-edge bg-orange sm:h-14 sm:w-14"
                >
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16202F"
                        strokeWidth="3"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M15 5l-7 7 7 7" />
                    </svg>
                </button>

                <div className="flex min-w-0 flex-1 items-center justify-center">
                    {photo ? (
                        <img
                            src={photo}
                            alt={alt ?? caption ?? `Gallery photo ${index}`}
                            className="max-h-[58vh] w-full rounded-[18px] object-contain sm:max-h-[70vh]"
                        />
                    ) : (
                        <div className="flex aspect-[4/5] w-full max-w-[760px] items-center justify-center rounded-[18px] bg-[#2B3D5C] text-[13px] text-[#C9D3E3] sm:aspect-[4/3]">
                            Photo, full width
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    aria-label="Next photo"
                    onClick={onNext}
                    className="box-border flex h-12 w-12 flex-none items-center justify-center rounded-full border-b-[5px] border-orange-edge bg-orange sm:h-14 sm:w-14"
                >
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16202F"
                        strokeWidth="3"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>

            {caption && <p className="font-hand mx-4 mb-0.5 text-center text-[22px] text-[#FFC48A]">{caption}</p>}
            <p className="mx-4 mb-0 pb-7 text-center text-sm text-[#C9D3E3]">Swipe left or right for more</p>
        </div>
    );
}
