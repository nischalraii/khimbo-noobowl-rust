import { cx } from './classNames';

interface StaffSwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    disabled?: boolean;
    tone?: 'default' | 'danger';
    size?: 'default' | 'compact';
    className?: string;
}

export function StaffSwitch({
    checked,
    onChange,
    label,
    disabled = false,
    tone = 'default',
    size = 'default',
    className,
}: StaffSwitchProps) {
    const isCompact = size === 'compact';
    const trackColor = disabled
        ? 'bg-[#E5E7EB]'
        : checked
          ? tone === 'danger'
              ? 'bg-danger'
              : 'bg-success'
          : 'bg-input-border';

    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={cx(
                'relative shrink-0 cursor-pointer rounded-full border-0 p-0 transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed',
                isCompact ? 'h-[26px] w-11' : 'h-8 w-14',
                trackColor,
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cx(
                    'absolute top-1/2 -translate-y-1/2 rounded-full bg-white',
                    isCompact ? 'h-[18px] w-[18px]' : 'h-6 w-6',
                    checked ? (isCompact ? 'right-[3px]' : 'right-1') : isCompact ? 'left-[3px]' : 'left-1',
                )}
            />
        </button>
    );
}
