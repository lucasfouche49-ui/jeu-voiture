import Panel from '@/components/Panel';
import Pill from '@/components/Pill';
import { formatCurrency, formatDate } from '@/lib/format';

export default function PendingList({ items, clients, currency }) {
  return (
    <Panel title="En attente d’encaissement" subtitle="Les factures à relancer en priorité">
      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-muted-foreground">Tout est encaissé.</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.slice(0, 5).map((item) => {
            const client = clients.find((entry) => entry.name === item.source);
            return (
              <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{item.source}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{formatDate(item.date)} · {client?.email || item.category}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-xs font-semibold tnum">{formatCurrency(item.amount, currency)}</span>
                  <Pill tone={item.status === 'en_retard' ? 'expense' : 'warn'}>
                    {item.status === 'en_retard' ? 'En retard' : 'En attente'}
                  </Pill>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
