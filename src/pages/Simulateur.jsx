import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Sparkles } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Panel from '@/components/Panel';
import ScenarioChart from '@/components/charts/ScenarioChart';
import { useFinance } from '@/hooks/useFinance';
import { formatCurrency } from '@/lib/format';
import { buildForecast, clientBreakdown, globalBalance, monthLabel } from '@/lib/finance';
import { cn } from '@/lib/utils';

export default function Simulateur() {
  const finance = useFinance();
  const currency = finance.settings.currency;
  const [lostClient, setLostClient] = useState('');
  const [raise, setRaise] = useState(10);
  const [oneOff, setOneOff] = useState('');

  const breakdown = useMemo(
    () => clientBreakdown(finance.revenus, finance.clients),
    [finance.revenus, finance.clients],
  );
  const forecast = useMemo(() => buildForecast(finance.revenus, finance.depenses, 12), [finance.revenus, finance.depenses]);
  const base = globalBalance(finance.revenus, finance.depenses);

  const baseIncome = forecast.assumptions.recurringIncome + forecast.assumptions.variableIncome;
  const baseExpense = forecast.assumptions.recurringExpense + forecast.assumptions.variableExpense;
  const lostShare = breakdown.find((client) => client.name === lostClient)?.share ?? 0;
  const scenarioIncome = baseIncome * (1 - lostShare / 100) * (1 + raise / 100);
  const scenarioNet = scenarioIncome - baseExpense;
  const baseNet = baseIncome - baseExpense;
  const amount = Number(oneOff) || 0;

  const rows = useMemo(() => {
    let cumulBase = base;
    let cumulScenario = base - amount;
    const out = [{ label: 'Auj.', base, scenario: cumulScenario }];
    for (let index = 1; index <= 12; index += 1) {
      const date = new Date();
      date.setMonth(date.getMonth() + index);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      cumulBase += baseNet;
      cumulScenario += scenarioNet;
      out.push({ label: monthLabel(key, false), base: cumulBase, scenario: cumulScenario });
    }
    return out;
  }, [base, baseNet, scenarioNet, amount]);

  const endBase = rows[rows.length - 1].base;
  const endScenario = rows[rows.length - 1].scenario;
  const gap = endScenario - endBase;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Et si…"
        title="Simulateur de scénarios"
        subtitle="Teste une décision avant de la prendre : perdre un client, augmenter tes tarifs, absorber une grosse dépense."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Le scénario" subtitle="Bouge les curseurs" className="lg:col-span-1">
          <div className="space-y-5">
            <div>
              <label className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                Je perds un client
              </label>
              <select
                value={lostClient}
                onChange={(event) => setLostClient(event.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-border bg-card px-2.5 text-xs"
              >
                <option value="">Aucun client perdu</option>
                {breakdown.map((client) => (
                  <option key={client.name} value={client.name}>
                    {client.name} ({Math.round(client.share)} %)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                  J'augmente mes tarifs
                </label>
                <span className="text-xs font-semibold tnum">+{raise} %</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                step="5"
                value={raise}
                onChange={(event) => setRaise(Number(event.target.value))}
                className="mt-2 w-full accent-primary"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                Grosse dépense imprévue
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={oneOff}
                onChange={(event) => setOneOff(event.target.value)}
                placeholder="0"
                className="mt-1.5 h-9 w-full rounded-lg border border-border bg-card px-2.5 text-xs tnum"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">Matériel, réparation, impôt oublié…</p>
            </div>

            <p className="flex gap-2 rounded-xl bg-secondary px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Perdre un client coupe son revenu et réduit ton exposition. Augmenter tes tarifs s'applique à toutes tes rentrées.
            </p>
          </div>
        </Panel>

        <div className="space-y-4 lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Net mensuel</p>
              <p className={cn('mt-1.5 font-heading text-lg font-semibold tnum', scenarioNet >= 0 ? 'text-income' : 'text-expense')}>
                {formatCurrency(scenarioNet, currency)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground tnum">au lieu de {formatCurrency(baseNet, currency)}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Trésorerie à 12 mois</p>
              <p className="mt-1.5 font-heading text-lg font-semibold tnum">{formatCurrency(endScenario, currency)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground tnum">au lieu de {formatCurrency(endBase, currency)}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Écart</p>
              <p className={cn('mt-1.5 flex items-center gap-1 font-heading text-lg font-semibold tnum', gap >= 0 ? 'text-income' : 'text-expense')}>
                {gap >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                {formatCurrency(Math.abs(gap), currency)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">sur ta trésorerie finale</p>
            </div>
          </div>

          <Panel title="Scénario contre réalité" subtitle="Trajectoire de trésorerie sur 12 mois">
            <ScenarioChart rows={rows} currency={currency} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
