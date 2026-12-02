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
      className="grid gap-0.5 p-0.5 rounded-md bg-[#0B0E14] border border-[#1E2433]"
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
              'flex flex-col items-center justify-center px-2 py-1 rounded-[5px] text-xs font-medium transition-colors duration-100 cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF2E7E]',
              active
                ? 'bg-[#1B2130] text-[#F8FAFC] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.4)]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]',
            ].join(' ')}
          >
            <span className="inline-flex items-center gap-1.5 leading-tight">
              {option.icon}
              <span>{option.label}</span>
            </span>
            {option.sublabel ? (
              <span className="text-[10px] font-mono tabular-nums text-[#94A3B8]/75 mt-0.5 leading-none">
                {option.sublabel}
              </span>
            ) : null}
          </button>
        );
      })}
    </fieldset>
  );
}
