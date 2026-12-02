import type { ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  sublabel?: string;
  icon?: ReactNode;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <fieldset
      aria-label={ariaLabel}
      className="grid gap-1 p-1 rounded-lg bg-[#0B0E14] border border-[#1E2433]"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={[
              'flex flex-col items-center justify-center px-2 py-1.5 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E7E]/60',
              active
                ? 'bg-[#131720] text-[#F8FAFC] border border-[#FF2E7E]/50 shadow-[0_0_12px_rgba(255,46,126,0.12)]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC] border border-transparent',
            ].join(' ')}
          >
            <span className="inline-flex items-center gap-1.5">
              {option.icon}
              <span>{option.label}</span>
            </span>
            {option.sublabel ? (
              <span className="text-[10px] font-mono text-[#94A3B8]/80 mt-0.5">
                {option.sublabel}
              </span>
            ) : null}
          </button>
        );
      })}
    </fieldset>
  );
}
