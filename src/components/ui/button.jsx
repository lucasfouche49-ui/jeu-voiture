import { forwardRef } from 'react';

export const Button = forwardRef(function Button(
  { className = '', variant = 'default', size = 'default', type = 'button', ...props },
  ref,
) {
  const variants = {
    default: 'bg-primary text-primary-foreground hover:opacity-90',
    ghost: 'text-foreground hover:bg-secondary',
    outline: 'border border-border bg-card text-foreground hover:bg-secondary',
  };
  const sizes = {
    default: 'h-10 px-4',
    sm: 'h-8 px-3 text-[11px]',
    icon: 'h-9 w-9',
  };

  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full text-xs font-medium transition-opacity disabled:pointer-events-none disabled:opacity-50 ${variants[variant] || variants.default} ${sizes[size] || sizes.default} ${className}`}
      {...props}
    />
  );
});
