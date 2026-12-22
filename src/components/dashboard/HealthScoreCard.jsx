export default function HealthScoreCard({ score, tips }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-panel">
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(hsl(var(--primary)) ${score * 3.6}deg, hsl(var(--secondary)) 0deg)` }}>
          <div className="grid h-12 w-12 place-items-center rounded-full bg-card">
            <span className="font-heading text-lg font-semibold tnum">{score}</span>
          </div>
        </div>
        <div>
          <h2 className="font-heading text-sm font-semibold">Santé financière</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">Un indicateur basé sur ton solde, tes encaissements et ta diversification.</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {tips.map((tip) => (
          <li key={tip} className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            {tip}
          </li>
        ))}
      </ul>
    </section>
  );
}
