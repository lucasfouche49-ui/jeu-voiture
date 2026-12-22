import { createContext, useContext, useEffect } from 'react';

const DialogContext = createContext(null);

export function Dialog({ open, onOpenChange, children }) {
  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      {children}
    </DialogContext.Provider>
  );
}

export function DialogContent({ children, className = '' }) {
  const { open, onOpenChange } = useContext(DialogContext);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
    >
      <div role="dialog" aria-modal="true" className={`w-full rounded-2xl border border-border bg-card p-5 shadow-xl ${className}`}>
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({ className = '', ...props }) {
  return <div className={`mb-4 space-y-1 ${className}`} {...props} />;
}

export function DialogTitle({ className = '', ...props }) {
  return <h2 className={`font-heading text-lg font-semibold ${className}`} {...props} />;
}
