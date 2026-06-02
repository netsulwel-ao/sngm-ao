import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary/90 shadow-md active:scale-[0.98]',
  secondary: 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-container-high active:scale-[0.98]',
  danger: 'bg-sovereign-accent text-on-error hover:bg-sovereign-accent/90 shadow-md active:scale-[0.98]',
  ghost: 'text-on-surface-variant hover:bg-surface-container-high active:scale-[0.98]',
}

const sizes = {
  sm: 'h-9 px-3 text-label-sm',
  md: 'h-10 px-4 text-label-md',
  lg: 'h-12 px-6 text-label-md',
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
