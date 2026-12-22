import { useMemo, useState } from 'react';
import { CalendarCheck, Pencil, Plus, Target, Trash2 } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Panel from '@/components/Panel';
import Pill from '@/components/Pill';
import GoalDialog from '@/components/goals/GoalDialog';
import { useFinance } from '@/hooks/useFinance';
import { formatCurrency, formatDateLong, formatDate } from '@/lib/format';
import { averageMonthlyNet, goalProjection, monthlySeries } from '@/lib/finance';

export default function Objectifs() {
  const finance = useFinance();
  const [dialog, setDialog] = useState({ open: false, initial: null });
  const currency = finance.settings.currency;

  const monthlySavings = useMemo(
    () => averageMonthlyNet(monthlySeries(finance.revenus, finance.depenses, 6)),
    [finance.revenus, finance.depenses],
  );

  const goals = useMemo(
    () => finance.objectifs.map((goal) => {
      const progress = Math.min(
        Math.round((Number(goal.current_amount || 0) / (Number(goal.target_amount) || 1)) * 100),
        100,
      );
      return { ...goal, progress, projection: goalProjection(goal, monthlySavings) };
    }),
    [finance.objectifs, monthlySavings],
  );

  const totalSaved = goals.reduce((sum, goal) => sum + Number(goal.current_amount || 0), 0);
  const totalTarget = goals.reduce((sum, goal) => sum + Number(goal.target_amount || 0), 0);

  const addContribution = async (goal, amount) => {
    await finance.objectifsApi.update(goal.id, {
      current_amount: Number(goal.current_amount || 0) + amount,
    });
  };

  const remove = async (goal) => {
    if (!window.confirm(`Supprimer l’objectif « ${goal.name} » ?`)) return;
    await finance.objectifsApi.remove(goal.id);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Ce vers quoi tu épargnes"
        title="Objectifs"
        subtitle="Chaque objectif avance avec ta capacité d'épargne réelle des derniers mois."
        actions={
          <button
            type="button"
            onClick={() => setDialog({ open: true, initial: null })}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" /> Nouvel objectif
          </button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Déjà mis de côté</p>
          <p className="mt-1.5 font-heading text-xl font-semibold tnum">{formatCurrency(totalSaved, currency)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Total visé</p>
          <p className="mt-1.5 font-heading text-xl font-semibold tnum">{formatCurrency(totalTarget, currency)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Capacité d'épargne</p>
          <p className="mt-1.5 font-heading text-xl font-semibold tnum text-income">
            {formatCurrency(monthlySavings, currency)} <span className="text-xs font-normal text-muted-foreground">/ mois</span>
          </p>
        </div>
      </div>

      {finance.loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((index) => <div key={index} className="h-52 animate-pulse rounded-2xl bg-secondary" />)}
        </div>
      ) : goals.length === 0 ? (
        <Panel>
          <div className="py-10 text-center">
            <Target className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">Aucun objectif pour l'instant</p>
            <p className="mt-1 text-xs text-muted-foreground">Un matelas de sécurité de 3 mois de charges est un bon premier cap.</p>
          </div>
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {goals.map((goal) => {
            const { projection } = goal;
            return (
              <section key={goal.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-sm font-semibold">{goal.name}</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground tnum">
                      {formatCurrency(goal.current_amount, currency)} sur {formatCurrency(goal.target_amount, currency)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => setDialog({ open: true, initial: goal })} aria-label="Modifier" className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => remove(goal)} aria-label="Supprimer" className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-expense/10 hover:text-expense">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{goal.progress} % atteint</span>
                    <span className="tnum">reste {formatCurrency(projection.remaining, currency)}</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-income transition-all duration-500"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-[11px]">
                  <p className="flex items-center gap-1.5 text-muted-foreground">
                    <CalendarCheck className="h-3 w-3 shrink-0" />
                    {projection.eta
                      ? `À ce rythme : ${formatDateLong(projection.eta)}`
                      : "Ajoute un peu chaque mois pour lancer la projection"}
                  </p>
                  {goal.deadline && (
                    <p className="flex items-center gap-2">
                      <span className="text-muted-foreground">Échéance {formatDate(goal.deadline, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      <Pill tone={projection.reachable ? 'income' : 'warn'}>
                        {projection.reachable ? 'dans les temps' : 'juste'}
                      </Pill>
                    </p>
                  )}
                </div>

                <div className="mt-4 flex gap-2 border-t border-border pt-3">
                  {[50, 100, 500].map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => addContribution(goal, amount)}
                      className="flex-1 rounded-lg border border-border py-1.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                    >
                      + {formatCurrency(amount, currency)}
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <GoalDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
        initial={dialog.initial}
        onSubmit={(values) =>
          dialog.initial?.id
            ? finance.objectifsApi.update(dialog.initial.id, values)
            : finance.objectifsApi.create(values)
        }
      />
    </div>
  );
}
