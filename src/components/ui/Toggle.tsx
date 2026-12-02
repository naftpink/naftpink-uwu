interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
}

export function Toggle({ label, description, checked, onChange, id }: ToggleProps) {
  return (
    <label
      htmlFor={id}
      className="flex items-center justify-between gap-3 py-1.5 cursor-pointer select-none group"
    >
      <div className="min-w-0">
        <div className="text-xs font-medium text-[#F8FAFC] group-hover:text-white transition-colors">
          {label}
        </div>
        {description ? (
          <div className="text-[11px] text-[#94A3B8] truncate">{description}</div>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-150 cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E7E]/60',
          checked
            ? 'bg-[#FF2E7E] border-[#FF2E7E]'
            : 'bg-[#0B0E14] border-[#1E2433] hover:border-[#2e374d]',
        ].join(' ')}
      >
        <span
          className={[
            'inline-block h-3.5 w-3.5 rounded-full bg-[#F8FAFC] transition-transform duration-150',
            checked ? 'translate-x-4' : 'translate-x-0.5',
          ].join(' ')}
        />
      </button>
    </label>
  );
}
