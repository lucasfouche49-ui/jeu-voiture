export default function StatCard({ label, value, delta, tone, invert, icon: Icon, hint }) {
  const positive = Number(delta) >= 0;
  const favorable = invert ? !positive : positive;

  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-panel">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
        {Icon && <Icon className={`h-4 w-4 ${tone === 'expense' ? 'text-expense' : tone === 'income' ? 'text-income' : 'text-primary'}`} />}
      </div>
      <p className="mt-3 font-heading text-xl font-semibold tracking-tight tnum">{value}</p>
      <div className="mt-2 flex items-center gap-1.5 text-[10px]">
        {delta !== null && delta !== undefined && (
          <span className={favorable ? 'text-income' : 'text-expense'}>
            {positive ? '+' : ''}{delta} %
          </span>
        )}
        {hint && <span className="text-muted-foreground">{hint}</span>}
      </div>
    </article>
  );
}
