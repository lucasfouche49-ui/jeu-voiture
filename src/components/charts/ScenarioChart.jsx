import { formatCurrency } from '@/lib/format';

function compactCurrency(value, currency) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export default function ScenarioChart({ rows, currency }) {
  const width = 720;
  const height = 280;
  const margin = { top: 24, right: 18, bottom: 36, left: 68 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const values = rows.flatMap((row) => [row.base, row.scenario]);
  const maxValue = Math.max(1, ...values);
  const minValue = Math.min(0, ...values);
  const range = maxValue - minValue || 1;
  const xAt = (index) => margin.left + (chartWidth * index) / Math.max(1, rows.length - 1);
  const yAt = (value) => margin.top + chartHeight - ((value - minValue) / range) * chartHeight;
  const basePoints = rows.map((row, index) => `${xAt(index)},${yAt(row.base)}`).join(' ');
  const scenarioPoints = rows.map((row, index) => `${xAt(index)},${yAt(row.scenario)}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[560px]" role="img" aria-label="Comparaison des trajectoires de trésorerie">
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = margin.top + chartHeight * ratio;
          const value = maxValue - range * ratio;
          return (
            <g key={ratio}>
              <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} stroke="hsl(var(--border))" strokeDasharray="3 4" />
              <text x={margin.left - 8} y={y + 3} textAnchor="end" fontSize="9" fill="hsl(var(--muted-foreground))">
                {compactCurrency(value, currency)}
              </text>
            </g>
          );
        })}
        <polyline points={basePoints} fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="2" strokeDasharray="4 4" />
        <polyline points={scenarioPoints} fill="none" stroke="hsl(var(--income))" strokeWidth="2.5" strokeLinejoin="round" />
        {rows.map((row, index) => (
          <g key={`${row.label}-${index}`}>
            {index % 2 === 0 || index === rows.length - 1 ? (
              <text x={xAt(index)} y={height - 12} textAnchor="middle" fontSize="9" fill="hsl(var(--muted-foreground))">{row.label}</text>
            ) : null}
            <circle cx={xAt(index)} cy={yAt(row.scenario)} r="2.5" fill="hsl(var(--income))" />
          </g>
        ))}
        <g transform={`translate(${margin.left}, 10)`}>
          <line x1="0" x2="18" y1="0" y2="0" stroke="hsl(var(--muted-foreground))" strokeDasharray="4 4" />
          <text x="24" y="3" fontSize="10" fill="hsl(var(--muted-foreground))">Sans changement</text>
          <line x1="140" x2="158" y1="0" y2="0" stroke="hsl(var(--income))" strokeWidth="2.5" />
          <text x="164" y="3" fontSize="10" fill="hsl(var(--muted-foreground))">Scénario</text>
        </g>
      </svg>
    </div>
  );
}
