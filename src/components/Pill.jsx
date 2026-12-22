const tones = {
  warn: 'border-warning/20 bg-warning/10 text-warning',
  expense: 'border-expense/20 bg-expense/10 text-expense',
  income: 'border-income/20 bg-income/10 text-income',
  pro: 'border-primary/20 bg-primary/10 text-primary',
  neutral: 'border-border bg-secondary text-muted-foreground',
};

export default function Pill({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${tones[tone] || tones.neutral} ${className}`}>
      {children}
    </span>
  );
}
