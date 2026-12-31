import type { ReactNode } from 'react';

interface PrimaryButtonProps {
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function PrimaryButton({ disabled, className = '', children }: PrimaryButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className={`h-14 w-full cursor-pointer rounded-full border-b-4 border-primary-dark bg-primary text-lg font-bold text-white outline-offset-2 outline-primary-dark hover:bg-link focus-visible:outline-3 disabled:cursor-not-allowed disabled:border-b-0 disabled:bg-disabled disabled:text-disabled-ink ${className}`}
    >
      {children}
    </button>
  );
}
