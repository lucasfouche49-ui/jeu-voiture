import { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Panel from '@/components/Panel';
import Pill from '@/components/Pill';
import ForecastChart from '@/components/charts/ForecastChart';
import { useFinance } from '@/hooks/useFinance';
import { formatCurrency, formatDate } from '@/lib/format';
import {
  buildForecast, globalBalance, monthLabel, nextTaxDeadlines, taxReserve,
} from '@/lib/finance';
import { cn } from '@/lib/utils';

const HORIZONS = [3, 6, 12];

export default function Previsions() {
  const finance = useFinance();
  const [months, setMonths] = useState(6);
  const currency = finance.settings.currency;

  const forecast = useMemo(
    () => buildForecast(finance.revenus, finance.depenses, months),
    [finance.revenus, finance.depenses, months],
  );
  const currentMonth = useMemo(() => monthLabel(new Date().toISOString().slice(0, 7)), []);
  const reserve = useMemo(
    () => taxReserve(finance.revenus.filter((revenue) => revenue.scope === 'pro'), finance.settings.tax_rate),
    [finance.revenus, finance.settings.tax_rate],
  );
  const deadlines = useMemo(() => nextTaxDeadlines(4), []);
  const balance = globalBalance(finance.revenus, finance.depenses);
  const endBalance = forecast.rows[forecast.rows.length - 1]?.cumul ?? balance;
  const monthlyNet = forecast.rows[0]?.net ?? 0;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Anticiper"
        title="Prévisions"
        subtitle="Ta trésorerie projetée à partir de tes revenus et dépenses récurrents, plus une moyenne prudente du reste."
        actions={
          <div className="inline-flex rounded-full border border-border bg-card p-1">
            {HORIZONS.map((horizon) => (
              <button
                key={horizon}
                type="button"
                onClick={() => setMonths(horizon)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                  months === horizon ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {horizon} mois
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Solde aujourd'hui</p>
          <p className="mt-1.5 font-heading text-xl font-semibold tnum">{formatCurrency(balance, currency)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Net moyen projeté</p>
          <p className={cn('mt-1.5 font-heading text-xl font-semibold tnum', monthlyNet >= 0 ? 'text-income' : 'text-expense')}>
            {formatCurrency(monthlyNet, currency)} <span className="text-xs font-normal text-muted-foreground">/ mois</span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Dans {months} mois</p>
          <p className="mt-1.5 font-heading text-xl font-semibold tnum">{formatCurrency(endBalance, currency)}</p>
        </div>
      </div>

      <Panel
        title="Trésorerie projetée"
        subtitle="Hypothèse : le récurrent se répète, le variable garde sa moyenne des 6 derniers mois"
      >
        <ForecastChart data={forecast.rows} currency={currency} height={300} />
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Détail mois par mois" className="lg:col-span-2" bodyClassName="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                <th className="py-2 pr-3 font-medium">Mois</th>
                <th className="py-2 pr-3 text-right font-medium">Entrées</th>
                <th className="py-2 pr-3 text-right font-medium">Sorties</th>
                <th className="py-2 pr-3 text-right font-medium">Net</th>
                <th className="py-2 text-right font-medium">Trésorerie</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {forecast.rows.map((row) => (
                <tr key={row.key}>
                  <td className="py-2 pr-3 text-xs font-medium">{row.label}</td>
                  <td className="py-2 pr-3 text-right text-xs text-income tnum">{formatCurrency(row.revenus, currency)}</td>
                  <td className="py-2 pr-3 text-right text-xs text-expense tnum">{formatCurrency(row.depenses, currency)}</td>
                  <td className={cn('py-2 pr-3 text-right text-xs font-medium tnum', row.net >= 0 ? 'text-income' : 'text-expense')}>
                    {formatCurrency(row.net, currency)}
                  </td>
                  <td className="py-2 text-right text-xs tnum">{formatCurrency(row.cumul, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <div className="space-y-4">
          <Panel title="Ce que je suppose" subtitle="Modifiable dans les paramètres">
            <ul className="space-y-2 text-xs">
              <li className="flex items-start justify-between gap-3">
                <span className="text-muted-foreground">Revenus récurrents</span>
                <span className="font-medium tnum">{formatCurrency(forecast.assumptions.recurringIncome, currency)}</span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <span className="text-muted-foreground">Revenus variables (moy.)</span>
                <span className="font-medium tnum">{formatCurrency(forecast.assumptions.variableIncome, currency)}</span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <span className="text-muted-foreground">Dépenses récurrentes</span>
                <span className="font-medium tnum">{formatCurrency(forecast.assumptions.recurringExpense, currency)}</span>
              </li>
              <li className="flex items-start justify-between gap-3">
                <span className="text-muted-foreground">Dépenses variables (moy.)</span>
                <span className="font-medium tnum">{formatCurrency(forecast.assumptions.variableExpense, currency)}</span>
              </li>
            </ul>
            <p className="mt-3 flex gap-2 rounded-xl bg-secondary px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              La projection s'appuie sur la fréquence de tes rentrées et sorties des six derniers mois.
            </p>
          </Panel>

          <Panel title="Réserve fiscale" subtitle={`Taux de mise de côté : ${Math.round(reserve.rate * 100)} %`}>
            <p className="font-heading text-xl font-semibold tnum text-primary">{formatCurrency(reserve.monthly, currency)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              sur {currentMonth} · {formatCurrency(reserve.yearToDate, currency)} provisionnés cette année
            </p>
            <ul className="mt-3 space-y-1.5 border-t border-border pt-3 text-[11px]">
              {deadlines.map((deadline) => (
                <li key={deadline} className="flex items-center justify-between">
                  <span className="text-muted-foreground">Échéance</span>
                  <span className="font-medium tnum">{formatDate(deadline, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-center gap-1.5">
              <Pill tone="pro">Société</Pill>
              <span className="text-[11px] text-muted-foreground">impôts et cotisations à provisionner</span>
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
