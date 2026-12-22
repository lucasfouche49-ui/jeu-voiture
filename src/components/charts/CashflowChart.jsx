import { formatCurrency } from '@/lib/format';

export default function CashflowChart({ data, currency }) {
  if (!data.length) return <p className="py-10 text-center text-xs text-muted-foreground">Pas encore de données.</p>;

  const width = 720;
  const height = 260;
  const margin = { top: 20, right: 18, bottom: 36, left: 58 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const baseline = margin.top + chartHeight;
  const maxValue = Math.max(1, ...data.map((item) => Math.max(item.revenus, item.depenses, Math.abs(item.cumul))));
  const groupWidth = chartWidth / data.length;
  const barWidth = Math.min(12, groupWidth / 3);
  const xAt = (index) => margin.left + groupWidth * index + groupWidth / 2;
  const yAt = (value) => margin.top + chartHeight - (value / maxValue) * chartHeight;
  const cumulativePoints = data.map((item, index) => `${xAt(index)},${yAt(item.cumul)}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[560px]" role="img" aria-label="Revenus, dépenses et solde cumulé sur douze mois">
        {[0, 0.5, 1].map((ratio) => {
          const y = margin.top + chartHeight * ratio;
          const value = maxValue * (1 - ratio);
          return (
            <g key={ratio}>
              <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} stroke="hsl(var(--border))" strokeDasharray="4 4" />
              <text x={margin.left - 8} y={y + 3} textAnchor="end" fontSize="9" fill="hsl(var(--muted-foreground))">
                {formatCurrency(value, currency)}
              </text>
            </g>
          );
        })}
        {data.map((item, index) => {
          const x = xAt(index);
          return (
            <g key={item.key}>
              <rect x={x - barWidth - 1} y={yAt(item.revenus)} width={barWidth} height={Math.max(0, baseline - yAt(item.revenus))} rx="3" fill="hsl(var(--income))" />
              <rect x={x + 1} y={yAt(item.depenses)} width={barWidth} height={Math.max(0, baseline - yAt(item.depenses))} rx="3" fill="hsl(var(--expense))" />
              <text x={x} y={height - 12} textAnchor="middle" fontSize="9" fill="hsl(var(--muted-foreground))">
                {item.label}{index === data.length - 1 ? ` ${item.year}` : ''}
              </text>
            </g>
          );
        })}
        <polyline points={cumulativePoints} fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((item, index) => (
          <circle key={item.key} cx={xAt(index)} cy={yAt(item.cumul)} r="3" fill="hsl(var(--primary))" />
        ))}
      </svg>
    </div>
  );
}
