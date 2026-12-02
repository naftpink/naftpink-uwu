interface SliderProps {
  id?: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  helperText?: string;
  onChange: (value: number) => void;
}

export function Slider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  disabled = false,
  helperText,
  onChange,
}: SliderProps) {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className={['space-y-1.5', disabled ? 'opacity-50' : ''].join(' ')}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-[#F8FAFC]">
          {label}
        </label>
        <span className="font-mono text-[11px] text-[#94A3B8]">
          {value}
          {unit}
        </span>
      </div>
      <div className="relative flex items-center">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[#0B0E14] accent-[#FF2E7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E7E]/60 disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(to right, #FF2E7E 0%, #FF2E7E ${pct}%, #1E2433 ${pct}%, #1E2433 100%)`,
          }}
        />
      </div>
      {helperText ? <p className="text-[11px] text-[#94A3B8]">{helperText}</p> : null}
    </div>
  );
}
