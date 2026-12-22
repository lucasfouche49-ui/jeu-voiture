import { formatCurrency } from '@/lib/format';

export default function WeeklySummary({ facts }) {
  const items = [
    { label: 'Rentré', value: facts.income, tone: 'text-income' },
    { label: 'Dépensé', value: facts.expense, tone: 'text-expense' },
    { label: 'En attente', value: facts.pending, tone: 'text-warning' },
    { label: 'Épargne estimée', value: facts.savings, tone: 'text-primary' },
  ];

  return (
    <section className="h-full rounded-2xl border border-border bg-card p-4 shadow-panel sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-sm font-semibold">Cette semaine en un coup d’œil</h2>
          <p className="mt-1 text-[11px] text-muted-foreground">Tes sept derniers jours, perso et pro</p>
        </div>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] text-muted-foreground">{facts.period}</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="rounded-xl bg-secondary/60 p-3">
            <p className="text-[10px] text-muted-foreground">{item.label}</p>
            <p className={`mt-1 text-sm font-semibold tnum ${item.tone}`}>{formatCurrency(item.value, facts.currency)}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-2 text-[11px] text-muted-foreground sm:grid-cols-2">
        <p>Principal client : <span className="font-medium text-foreground">{facts.topClient || '—'}</span></p>
        <p>Dépense la plus élevée : <span className="font-medium text-foreground">{facts.topExpense || '—'} {facts.topExpense ? formatCurrency(facts.topExpenseAmount, facts.currency) : ''}</span></p>
      </div>
    </section>
  );
}
