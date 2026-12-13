'use client';

import { classNames } from '@/utils/helpers';

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-red-700',
  secondary: 'bg-secondary text-white hover:bg-blue-700',
  outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-white',
  ghost: 'text-gray-700 hover:text-primary',
};

/**
 * @param {{ variant?: keyof typeof VARIANTS, loading?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>} props
 */
export default function ClubButton({
  variant = 'primary',
  loading = false,
  disabled,
  className,
  children,
  ...rest
}) {
  return (
    <button
      disabled={disabled || loading}
      className={classNames(
        'inline-flex items-center justify-center font-semibold py-2.5 px-6 rounded-full transition-colors disabled:opacity-60 disabled:cursor-not-allowed',
        VARIANTS[variant],
        className
      )}
      {...rest}
    >
      {loading ? 'Please wait…' : children}
    </button>
  );
}
