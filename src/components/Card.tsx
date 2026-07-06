import React from 'react';
import { cn } from '../lib/utils';
import { useApp } from '../AppContext';
import { motion } from 'motion/react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  selected?: boolean;
  interactive?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, selected, interactive, children, onClick, ...props }, ref) => {
    const { settings } = useApp();

    const baseStyles = 'rounded-3xl p-6 transition-all';
    const bgStyles = settings.highContrast
      ? selected
        ? 'bg-orange-100 border-4 border-blue-600 shadow-none'
        : 'bg-white border-4 border-slate-900 shadow-none'
      : selected
      ? 'bg-white border-2 border-blue-400 shadow-[0_8px_30px_rgb(0,0,0,0.08)]'
      : 'bg-white border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgb(0,0,0,0.08)] hover:border-slate-200';
    
    const interactiveStyles = interactive ? 'cursor-pointer hover:shadow-md' : '';

    const Component = interactive && !settings.reduceMotion ? motion.div : 'div';
    const motionProps = interactive && !settings.reduceMotion ? { whileTap: { scale: 0.98 } } : {};

    return (
      <Component
        ref={ref}
        onClick={onClick}
        {...motionProps}
        className={cn(baseStyles, bgStyles, interactiveStyles, className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);
Card.displayName = 'Card';
