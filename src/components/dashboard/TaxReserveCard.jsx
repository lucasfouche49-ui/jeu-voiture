import { CalendarDays } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/format';

export default function TaxReserveCard({ monthly, yearToDate, rate, deadlines, currency }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-sm font-semibold">Réserve fiscale</h2>
          <p className="mt-1 text-[11px] text-muted-foreground">Provision estimée sur tes revenus pro</p>
        </div>
        <span className="rounded-full bg-secondary px-2 py-1 text-[10px] font-medium tnum">{Math.round(rate * 100)} %</span>
      </div>
      <p className="mt-4 font-heading text-xl font-semibold tnum">{formatCurrency(monthly, currency)}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">par mois · {formatCurrency(yearToDate, currency)} cette année</p>
      <div className="mt-4 space-y-2 border-t border-border pt-3">
        {deadlines.map((deadline) => (
          <div key={deadline} className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            Échéance {formatDate(deadline)}
          </div>
        ))}
      </div>
    </section>
  );
}
