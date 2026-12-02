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
    'bg-[#FF2E7E] text-[#F8FAFC] hover:bg-[#ff468d] active:bg-[#e1226c] border border-[#FF2E7E] shadow-[0_0_20px_rgba(255,46,126,0.22)]',
  secondary:
    'bg-[#131720] text-[#F8FAFC] hover:bg-[#191f2c] active:bg-[#1e2433] border border-[#1E2433]',
  ghost:
    'bg-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#131720] border border-transparent',
  danger:
    'bg-[#131720] text-[#FF5F56] hover:bg-[#FF5F56]/10 border border-[#1E2433] hover:border-[#FF5F56]/40',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-2.5 text-xs gap-1.5 rounded-md',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-lg',
  icon: 'h-8 w-8 p-0 rounded-md justify-center',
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
        'inline-flex items-center font-medium transition-colors duration-150 cursor-pointer select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E7E]/60',
        'disabled:opacity-50 disabled:pointer-events-none',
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
