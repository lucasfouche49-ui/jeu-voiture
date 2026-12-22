import { formatCurrency } from '@/lib/format';

const colors = ['#2563eb', '#16a36a', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function SourceDonut({ data, currency }) {
  const total = data.reduce((sum, item) => sum + Number(item.value || 0), 0);
  if (!total) return <p className="py-10 text-center text-xs text-muted-foreground">Aucun revenu encaissé.</p>;

  let cursor = 0;
  const gradient = data.map((item, index) => {
    const start = cursor;
    cursor += (Number(item.value) / total) * 100;
    return `${colors[index % colors.length]} ${start}% ${cursor}%`;
  }).join(', ');

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0 rounded-full" style={{ background: `conic-gradient(${gradient})` }}>
        <div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-card text-center">
          <span className="text-[10px] text-muted-foreground">Total</span>
          <span className="text-xs font-semibold tnum">{formatCurrency(total, currency)}</span>
        </div>
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-2">
        {data.map((item, index) => (
          <li key={item.name} className="flex items-center gap-2 text-[11px]">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: colors[index % colors.length] }} />
            <span className="min-w-0 flex-1 truncate">{item.name}</span>
            <span className="font-medium tnum">{formatCurrency(item.value, currency)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
