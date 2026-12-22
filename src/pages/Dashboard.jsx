import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Sparkles, Wallet } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import ScopeSwitch from '@/components/ScopeSwitch';
import StatCard from '@/components/StatCard';
import Panel from '@/components/Panel';
import CashflowChart from '@/components/charts/CashflowChart';
import SourceDonut from '@/components/charts/SourceDonut';
import HealthScoreCard from '@/components/dashboard/HealthScoreCard';
import AnomalyList from '@/components/dashboard/AnomalyList';
import TaxReserveCard from '@/components/dashboard/TaxReserveCard';
import ClientDependencyCard from '@/components/dashboard/ClientDependencyCard';
import WeeklySummary from '@/components/dashboard/WeeklySummary';
import RecentMovements from '@/components/RecentMovements';
import PendingList from '@/components/PendingList';
import { useFinance } from '@/hooks/useFinance';
import { formatCurrency, toNumber } from '@/lib/format';
import {
  averageMonthlyNet, clientBreakdown, globalBalance, monthlySeries, nextTaxDeadlines,
  sumAmount, taxReserve, variation,
} from '@/lib/finance';
import { clientDependency, detectAnomalies, healthScore } from '@/lib/insights';

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export default function Dashboard() {
  const finance = useFinance();
  const { loading, revenus, depenses, objectifs, clients, settings } = finance;
  const [scope, setScope] = useState('all');
  const currency = settings.currency;
  const monthTitle = `${MONTH_NAMES[new Date().getMonth()]} ${new Date().getFullYear()}`;

  const data = useMemo(() => {
    const rev = scope === 'all' ? revenus : revenus.filter((item) => item.scope === scope);
    const dep = scope === 'all' ? depenses : depenses.filter((item) => item.scope === scope);
    const series = monthlySeries(rev, dep, 12);
    const current = series[series.length - 1] || { revenus: 0, depenses: 0, net: 0 };
    const previous = series[series.length - 2] || { revenus: 0, depenses: 0, net: 0 };
    const reserve = taxReserve(rev.filter((item) => item.scope === 'pro'), settings.tax_rate);
    const savings = current.net - reserve.monthly;
    const breakdown = clientBreakdown(rev, clients);
    const pending = rev
      .filter((item) => item.status !== 'recu')
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    const movements = [
      ...rev.map((item) => ({
        id: `r-${item.id}`,
        type: 'revenu',
        date: item.date,
        label: item.source,
        category: item.category,
        amount: toNumber(item.amount),
        status: item.status,
        scope: item.scope,
      })),
      ...dep.map((item) => ({
        id: `d-${item.id}`,
        type: 'depense',
        date: item.date,
        label: item.label,
        category: item.category,
        amount: toNumber(item.amount),
        scope: item.scope,
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    return {
      series, current, previous, reserve, savings, breakdown, pending, movements,
      health: healthScore({ series, revenus: rev, depenses: dep, clients, objectifs }),
      anomalies: detectAnomalies(dep),
      dependency: clientDependency(rev, clients),
      balance: globalBalance(rev, dep),
      avgNet: averageMonthlyNet(series),
    };
  }, [revenus, depenses, objectifs, clients, settings.tax_rate, scope]);

  const weeklyFacts = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    const weekIncome = revenus.filter((item) => new Date(item.date) >= start);
    const weekExpense = depenses.filter((item) => new Date(item.date) >= start);
    const topExpense = [...weekExpense].sort((a, b) => Number(b.amount) - Number(a.amount))[0];
    const breakdown = clientBreakdown(revenus, clients);
    return {
      period: 'cette semaine',
      currency,
      income: sumAmount(weekIncome),
      expense: sumAmount(weekExpense),
      topClient: breakdown[0]?.name || '',
      topExpense: topExpense?.label || '',
      topExpenseAmount: Number(topExpense?.amount || 0),
      pending: sumAmount(revenus.filter((item) => item.status !== 'recu')),
      savings: data.savings,
      stable: settings.stability === 'stable',
    };
  }, [revenus, depenses, clients, currency, data.savings, settings.stability]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-9 w-56 animate-pulse rounded-lg bg-secondary" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => <div key={index} className="h-28 animate-pulse rounded-2xl bg-secondary" />)}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-secondary" />
      </div>
    );
  }

  const empty = revenus.length === 0 && depenses.length === 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow={monthTitle}
        title="Tableau de bord"
        subtitle="Où va ton argent, ce qui rentre, ce qui arrive ensuite. Perso et pro ensemble."
        actions={
          <>
            <ScopeSwitch value={scope} onChange={setScope} />
            <Link
              to="/revenus"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Ajouter un revenu
            </Link>
          </>
        }
      />

      {settings.demo_seeded && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-border bg-card px-4 py-2.5 text-[11px] text-muted-foreground">
          <span className="font-medium text-foreground">Données d'exemple (12 mois)</span>
          <span>·</span>
          <span>Solde {formatCurrency(data.balance, currency)}</span>
          <span>·</span>
          <span>Moyenne nette {formatCurrency(data.avgNet, currency)} / mois</span>
          <button
            type="button"
            onClick={finance.clearDemo}
            disabled={finance.busy}
            className="ml-auto rounded-full border border-border px-2.5 py-1 text-[11px] transition-colors hover:text-foreground disabled:opacity-50"
          >
            {finance.busy ? 'Suppression…' : 'Effacer les données de démo'}
          </button>
        </div>
      )}

      {empty ? (
        <Panel>
          <div className="py-12 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-3 font-heading text-base font-semibold">Ton tableau de bord est prêt</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Ajoute un premier revenu et une première dépense : les graphiques, le score et les projections se remplissent tout seuls.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link
                to="/revenus"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground"
              >
                Ajouter un revenu
              </Link>
              <button
                type="button"
                onClick={finance.seedDemo}
                disabled={finance.busy}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-medium text-muted-foreground disabled:opacity-50"
              >
                {finance.busy ? 'Chargement…' : 'Voir avec des données d’exemple'}
              </button>
            </div>
          </div>
        </Panel>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Revenus du mois"
              value={formatCurrency(data.current.revenus, currency)}
              delta={variation(data.current.revenus, data.previous.revenus)}
              tone="income"
              icon={ArrowDownLeft}
              hint="vs mois dernier"
            />
            <StatCard
              label="Dépenses du mois"
              value={formatCurrency(data.current.depenses, currency)}
              delta={variation(data.current.depenses, data.previous.depenses)}
              tone="expense"
              invert
              icon={ArrowUpRight}
              hint="vs mois dernier"
            />
            <StatCard
              label="Solde net"
              value={formatCurrency(data.current.net, currency)}
              delta={variation(data.current.net, data.previous.net)}
              icon={Wallet}
              hint="revenus − dépenses"
            />
            <StatCard
              label="Épargne du mois"
              value={formatCurrency(data.savings, currency)}
              delta={variation(data.savings, data.previous.net)}
              icon={PiggyBank}
              hint="après réserve fiscale"
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <Panel
              title="Flux sur 12 mois"
              subtitle="Barres : revenus et dépenses · Ligne : solde cumulé"
              className="xl:col-span-2"
              action={
                <div className="hidden items-center gap-3 text-[11px] text-muted-foreground sm:flex">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-income" /> Revenus</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-expense" /> Dépenses</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" /> Cumul</span>
                </div>
              }
            >
              <CashflowChart data={data.series} currency={currency} />
            </Panel>

            <div className="space-y-4">
              <HealthScoreCard score={data.health.score} tips={data.health.tips} />
              <TaxReserveCard
                monthly={data.reserve.monthly}
                yearToDate={data.reserve.yearToDate}
                rate={data.reserve.rate}
                deadlines={nextTaxDeadlines(2)}
                currency={currency}
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <WeeklySummary facts={weeklyFacts} />
            </div>
            <PendingList items={data.pending} clients={clients} currency={currency} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Panel title="Revenus par source" subtitle="Sur l'ensemble des données">
              <SourceDonut
                data={data.breakdown.slice(0, 5).map((client) => ({ name: client.name, value: client.total }))}
                currency={currency}
              />
            </Panel>
            <AnomalyList items={data.anomalies} currency={currency} />
            <ClientDependencyCard alert={data.dependency} breakdown={data.breakdown} currency={currency} />
          </div>

          <RecentMovements items={data.movements} currency={currency} />
        </>
      )}
    </div>
  );
}
