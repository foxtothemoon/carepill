import React from 'react';
import { cn } from '../lib/utils';
import { useApp } from '../AppContext';
import { motion } from 'motion/react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'default' | 'large' | 'icon';
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'default', fullWidth, ...props }, ref) => {
    const { settings } = useApp();

    const baseStyles = 'inline-flex items-center justify-center rounded-2xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none active:scale-95';
    
    const variants = {
      primary: 'bg-gradient-to-br from-blue-500 to-blue-700 text-white hover:from-blue-600 hover:to-blue-800 shadow-md shadow-blue-900/10 border border-blue-400/20',
      secondary: 'bg-white/60 backdrop-blur-md border border-white/80 text-blue-900 hover:bg-white/80 shadow-sm',
      outline: 'border-2 border-slate-300 bg-transparent text-blue-950 hover:bg-blue-50',
      ghost: 'bg-transparent text-blue-900 hover:bg-blue-50',
      danger: 'bg-red-100 text-red-700 hover:bg-red-200',
    };

    const sizes = {
      default: 'h-14 px-6 py-4 text-[1em]',
      large: 'h-16 px-8 py-5 text-[1.1em]',
      icon: 'h-14 w-14',
    };

    // If high contrast, we can boost contrast colors
    const highContrastVariants = {
      primary: 'bg-blue-700 text-white border-2 border-slate-900',
      secondary: 'bg-blue-800 text-white border-2 border-slate-900',
      outline: 'border-4 border-slate-900 text-slate-900 font-bold',
      ghost: 'text-slate-900 font-bold underline',
      danger: 'bg-red-700 text-white border-2 border-slate-900',
    };

    const currentVariants = settings.highContrast ? highContrastVariants : variants;

    const Component = settings.reduceMotion ? 'button' : motion.button;
    const motionProps = settings.reduceMotion ? {} : { whileTap: { scale: 0.96 } };

    return (
      <Component
        ref={ref}
        {...motionProps}
        className={cn(
          baseStyles,
          currentVariants[variant],
          sizes[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
