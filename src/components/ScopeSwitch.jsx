const options = [
  { value: 'all', label: 'Tout' },
  { value: 'pro', label: 'Pro' },
  { value: 'perso', label: 'Perso' },
];

export default function ScopeSwitch({ value, onChange }) {
  return (
    <div className="inline-flex rounded-full border border-border bg-card p-1" aria-label="Périmètre">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${value === option.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
