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
    <div className={['space-y-2', disabled ? 'opacity-45' : ''].join(' ')}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs text-[#CBD5E1]">
          {label}
        </label>
        <span className="font-mono tabular-nums text-[11px] text-[#94A3B8]">
          {value}
          {unit}
        </span>
      </div>
      <div className="relative flex items-center py-0.5">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          className="uwu-range w-full cursor-pointer disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(to right, #FF2E7E 0%, #FF2E7E ${pct}%, #1E2433 ${pct}%, #1E2433 100%)`,
          }}
        />
      </div>
      {helperText ? <p className="text-[11px] text-[#64748B]">{helperText}</p> : null}
    </div>
  );
}
