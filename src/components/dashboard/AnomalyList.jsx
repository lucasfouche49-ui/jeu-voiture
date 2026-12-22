import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/format';

export default function AnomalyList({ items, currency }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-panel">
      <h2 className="font-heading text-sm font-semibold">Anomalies à surveiller</h2>
      {items.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <CheckCircle2 className="h-5 w-5 text-income" />
          <p className="mt-2 text-[11px] text-muted-foreground">Aucune dépense inhabituelle détectée.</p>
        </div>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <div className="min-w-0">
                <p className="text-[11px] leading-relaxed">{item.message}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{formatDate(item.date)} · <span className="font-medium tnum">{formatCurrency(item.amount, currency)}</span></p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
