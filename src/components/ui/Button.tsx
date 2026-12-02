import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#FF2E7E] text-white hover:bg-[#ff428b] active:bg-[#e0246d] border border-[#FF2E7E] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]',
  secondary:
    'bg-[#181D29] text-[#F8FAFC] hover:bg-[#1E2536] active:bg-[#232B3E] border border-[#252D40] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
  ghost:
    'bg-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#181D29] border border-transparent',
  danger:
    'bg-transparent text-[#94A3B8] hover:text-[#FF5F56] hover:bg-[#FF5F56]/10 border border-[#1E2433] hover:border-[#FF5F56]/30',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
  md: 'h-8 px-3 text-xs gap-1.5 rounded-md',
  icon: 'h-7 w-7 p-0 rounded-md justify-center',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        'inline-flex items-center font-medium transition-colors duration-100 cursor-pointer select-none',
        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF2E7E]',
        'disabled:opacity-45 disabled:pointer-events-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}
