import { useEffect, useRef, useState } from 'react';
import { Check, Plus, Sparkles, Trash2, X } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Panel from '@/components/Panel';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useFinance } from '@/hooks/useFinance';
import { CURRENCIES } from '@/lib/finance';
import { cn } from '@/lib/utils';

function CategoryEditor({ title, categories = [], onChange }) {
  const [value, setValue] = useState('');
  const add = () => {
    const next = value.trim();
    if (!next || categories.includes(next)) return;
    onChange([...categories, next]);
    setValue('');
  };
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">{title}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {categories.map((category) => (
          <span key={category} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px]">
            {category}
            <button type="button" onClick={() => onChange(categories.filter((item) => item !== category))} aria-label={`Retirer ${category}`} className="text-muted-foreground hover:text-expense">
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <Input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              add();
            }
          }}
          placeholder="Ajouter une catégorie"
          className="h-9 text-xs"
        />
        <Button type="button" variant="outline" size="sm" onClick={add} className="h-9">
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

export default function Parametres() {
  const finance = useFinance();
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);
  const initRef = useRef(false);

  useEffect(() => {
    if (finance.loading || initRef.current) return;
    initRef.current = true;
    const rate = Number(finance.settings.tax_rate);
    setForm({
      ...finance.settings,
      tax_rate: rate <= 1 ? Math.round(rate * 100) : Math.round(rate),
    });
  }, [finance.loading, finance.settings]);

  if (!form) {
    return <div className="h-64 animate-pulse rounded-2xl bg-secondary" />;
  }

  const save = async () => {
    await finance.saveSettings({
      ...form,
      tax_rate: Number(form.tax_rate) / 100,
      savings_target: Number(form.savings_target) || 0,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Ton cadre"
        title="Paramètres"
        subtitle="Devise, réserve fiscale et catégories. Tout est modifiable, rien n'est imposé."
        actions={
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            {saved ? <Check className="h-3.5 w-3.5" /> : null}
            {saved ? 'Enregistré' : 'Enregistrer'}
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Général" subtitle="Devise d'affichage et priorité d'épargne">
          <div className="space-y-4">
            <div>
              <Label className="text-xs text-muted-foreground">Devise</Label>
              <select
                value={form.currency}
                onChange={(event) => setForm({ ...form, currency: event.target.value })}
                className="mt-1.5 h-10 w-full rounded-lg border border-border bg-card px-2.5 text-sm"
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>{currency}</option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="tax" className="text-xs text-muted-foreground">
                Taux de mise de côté impôts & cotisations (%)
              </Label>
              <Input
                id="tax"
                type="number"
                min="0"
                max="60"
                value={form.tax_rate}
                onChange={(event) => setForm({ ...form, tax_rate: event.target.value })}
              />
              <p className="mt-1 text-[11px] text-muted-foreground">25 % par défaut, appliqué à tes revenus pro.</p>
            </div>

            <div>
              <Label htmlFor="savings" className="text-xs text-muted-foreground">Objectif d'épargne mensuel</Label>
              <Input
                id="savings"
                type="number"
                min="0"
                value={form.savings_target}
                onChange={(event) => setForm({ ...form, savings_target: event.target.value })}
              />
            </div>

            <div>
              <Label className="text-xs text-muted-foreground">Tes revenus sont plutôt</Label>
              <div className="mt-1.5 flex h-10 items-center rounded-lg border border-border p-1">
                {[
                  { value: 'stable', label: 'Stables' },
                  { value: 'variable', label: 'Variables' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setForm({ ...form, stability: option.value })}
                    className={cn(
                      'flex-1 rounded-md py-1.5 text-xs font-medium transition-colors',
                      form.stability === option.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Catégories" subtitle="Ajoute ou retire ce qui te ressemble">
          <div className="space-y-5">
            <CategoryEditor
              title="Revenus"
              categories={form.income_categories}
              onChange={(income_categories) => setForm({ ...form, income_categories })}
            />
            <CategoryEditor
              title="Dépenses"
              categories={form.expense_categories}
              onChange={(expense_categories) => setForm({ ...form, expense_categories })}
            />
          </div>
        </Panel>
      </div>

      <Panel title="Données" subtitle="Les données d'exemple servent à voir le rendu, elles t'appartiennent">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-muted-foreground">
            {finance.settings.demo_seeded
              ? 'Les données d’exemple (12 mois) sont actives. Supprime-les quand tu veux repartir de zéro.'
              : 'Aucune donnée d’exemple active. Tu peux en charger pour explorer l’app.'}
          </div>
          <div className="flex flex-wrap gap-2">
            {finance.settings.demo_seeded ? (
              <Button variant="outline" size="sm" onClick={finance.clearDemo} disabled={finance.busy} className="gap-1.5">
                <Trash2 className="h-3.5 w-3.5" /> {finance.busy ? 'Suppression…' : 'Effacer les données de démo'}
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={finance.seedDemo} disabled={finance.busy} className="gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> {finance.busy ? 'Chargement…' : 'Charger des données d’exemple'}
              </Button>
            )}
          </div>
        </div>
      </Panel>
    </div>
  );
}
