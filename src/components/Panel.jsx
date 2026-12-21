export default function Panel({ title, subtitle, action, className = '', bodyClassName = '', children }) {
  return (
    <section className={`rounded-2xl border border-border bg-card shadow-panel ${className}`}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div>
            {title && <h2 className="font-heading text-sm font-semibold">{title}</h2>}
            {subtitle && <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={`p-4 sm:p-5 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
