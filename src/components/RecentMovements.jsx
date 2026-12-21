import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import Panel from '@/components/Panel';
import { formatCurrency, formatDate } from '@/lib/format';

export default function RecentMovements({ items, currency }) {
  return (
    <Panel title="Derniers mouvements" subtitle="Tes cinq opérations les plus récentes">
      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-muted-foreground">Aucun mouvement pour le moment.</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => {
            const revenue = item.type === 'revenu';
            const Icon = revenue ? ArrowDownLeft : ArrowUpRight;
            return (
              <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${revenue ? 'bg-income/10 text-income' : 'bg-expense/10 text-expense'}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{item.label}</p>
                  <p className="text-[11px] text-muted-foreground">{formatDate(item.date)} · {item.category}</p>
                </div>
                <span className={`text-xs font-semibold tnum ${revenue ? 'text-income' : 'text-expense'}`}>
                  {revenue ? '+' : '−'}{formatCurrency(item.amount, currency)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
