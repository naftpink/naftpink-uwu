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
      className="flex items-center justify-between gap-3 py-1 cursor-pointer select-none group"
    >
      <div className="min-w-0">
        <div className="text-xs text-[#CBD5E1] group-hover:text-[#F8FAFC] transition-colors">
          {label}
        </div>
        {description ? (
          <div className="text-[11px] text-[#64748B] truncate">{description}</div>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          'relative inline-flex h-[18px] w-8 shrink-0 items-center rounded-full border transition-colors duration-100 cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF2E7E]',
          checked
            ? 'bg-[#FF2E7E] border-[#FF2E7E]'
            : 'bg-[#0B0E14] border-[#252D40] hover:border-[#37435c]',
        ].join(' ')}
      >
        <span
          className={[
            'inline-block h-3 w-3 rounded-full bg-[#F8FAFC] transition-transform duration-100',
            checked ? 'translate-x-[15px]' : 'translate-x-[2px]',
          ].join(' ')}
        />
      </button>
    </label>
  );
}
