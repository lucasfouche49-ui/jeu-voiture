import { formatCurrency } from '@/lib/format';

export default function ClientDependencyCard({ alert, breakdown, currency }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-panel">
      <h2 className="font-heading text-sm font-semibold">Dépendance clients</h2>
      <p className={`mt-2 text-[11px] leading-relaxed ${alert ? 'text-expense' : 'text-muted-foreground'}`}>
        {alert?.message || 'Ta répartition des revenus est équilibrée.'}
      </p>
      <ul className="mt-4 space-y-3">
        {breakdown.filter((item) => item.total > 0).slice(0, 3).map((item) => (
          <li key={item.name}>
            <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
              <span className="truncate">{item.name}</span>
              <span className="text-muted-foreground tnum">{Math.round(item.share)} % · {formatCurrency(item.total, currency)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
              <div className={`h-full rounded-full ${item.share > 40 ? 'bg-expense' : 'bg-income'}`} style={{ width: `${Math.min(item.share, 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
