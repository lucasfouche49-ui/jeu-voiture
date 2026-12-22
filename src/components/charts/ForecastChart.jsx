import { formatCurrency } from '@/lib/format';

export default function ForecastChart({ data, currency, height = 300 }) {
  if (!data.length) return <p className="py-10 text-center text-xs text-muted-foreground">Pas encore de projection.</p>;

  const width = 720;
  const margin = { top: 20, right: 18, bottom: 42, left: 68 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const values = data.flatMap((item) => [item.revenus, item.depenses, item.cumul]);
  const maxValue = Math.max(1, ...values);
  const minValue = Math.min(0, ...values);
  const range = maxValue - minValue || 1;
  const groupWidth = chartWidth / data.length;
  const xAt = (index) => margin.left + groupWidth * index + groupWidth / 2;
  const yAt = (value) => margin.top + chartHeight - ((value - minValue) / range) * chartHeight;
  const points = data.map((item, index) => `${xAt(index)},${yAt(item.cumul)}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[560px]" role="img" aria-label="Trésorerie projetée">
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = margin.top + chartHeight * ratio;
          const value = maxValue - range * ratio;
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
          const zeroY = yAt(0);
          const revenueY = yAt(item.revenus);
          const expenseY = yAt(item.depenses);
          return (
            <g key={item.key}>
              <rect x={x - 10} y={Math.min(revenueY, zeroY)} width="8" height={Math.max(1, Math.abs(zeroY - revenueY))} rx="2" fill="hsl(var(--income))" opacity="0.65" />
              <rect x={x + 2} y={Math.min(expenseY, zeroY)} width="8" height={Math.max(1, Math.abs(zeroY - expenseY))} rx="2" fill="hsl(var(--expense))" opacity="0.65" />
              <text x={x} y={height - 14} textAnchor="middle" fontSize="9" fill="hsl(var(--muted-foreground))">
                {item.label.split(' ')[0]}
              </text>
            </g>
          );
        })}
        <polyline points={points} fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((item, index) => (
          <circle key={item.key} cx={xAt(index)} cy={yAt(item.cumul)} r="3" fill="hsl(var(--primary))" />
        ))}
      </svg>
    </div>
  );
}
