import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Panel from '@/components/Panel';
import Pill from '@/components/Pill';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFinance } from '@/hooks/useFinance';
import { formatCurrency, formatDate, toNumber } from '@/lib/format';

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function emptyForm(kind) {
  return kind === 'revenu'
    ? { source: '', amount: '', date: today(), category: 'Prestation', status: 'recu', scope: 'pro', note: '' }
    : { label: '', amount: '', date: today(), category: 'Autre', scope: 'perso', note: '' };
}

function MovementDialog({ open, onOpenChange, initial, kind, clients, onSubmit }) {
  const [form, setForm] = useState(() => emptyForm(kind));
  const [saving, setSaving] = useState(false);
  const revenue = kind === 'revenu';

  useEffect(() => {
    if (open) setForm(initial ? { ...initial } : emptyForm(kind));
  }, [open, initial, kind]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit({ ...form, amount: toNumber(form.amount) });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  const selectClass = 'flex h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{initial ? 'Modifier' : 'Ajouter'} {revenue ? 'un revenu' : 'une dépense'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label htmlFor={`${kind}-label`}>{revenue ? 'Client ou source' : 'Libellé'}</Label>
            <Input
              id={`${kind}-label`}
              list={revenue ? `${kind}-clients` : undefined}
              value={revenue ? form.source : form.label}
              onChange={(event) => setForm({ ...form, [revenue ? 'source' : 'label']: event.target.value })}
              required
            />
            {revenue && (
              <datalist id={`${kind}-clients`}>
                {clients.map((client) => <option key={client.id} value={client.name} />)}
              </datalist>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor={`${kind}-amount`}>Montant</Label>
              <Input id={`${kind}-amount`} type="number" min="0" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required />
            </div>
            <div>
              <Label htmlFor={`${kind}-date`}>Date</Label>
              <Input id={`${kind}-date`} type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor={`${kind}-category`}>Catégorie</Label>
              <Input id={`${kind}-category`} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
            </div>
            <div>
              <Label htmlFor={`${kind}-scope`}>Périmètre</Label>
              <select id={`${kind}-scope`} className={selectClass} value={form.scope} onChange={(event) => setForm({ ...form, scope: event.target.value })}>
                <option value="pro">Pro</option>
                <option value="perso">Perso</option>
              </select>
            </div>
          </div>
          {revenue && (
            <div>
              <Label htmlFor="revenue-status">Statut</Label>
              <select id="revenue-status" className={selectClass} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                <option value="recu">Encaissé</option>
                <option value="en_attente">En attente</option>
                <option value="en_retard">En retard</option>
              </select>
            </div>
          )}
          <div>
            <Label htmlFor={`${kind}-note`}>Note</Label>
            <Input id={`${kind}-note`} value={form.note || ''} onChange={(event) => setForm({ ...form, note: event.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function MovementsPage({ kind }) {
  const finance = useFinance();
  const revenue = kind === 'revenu';
  const items = revenue ? finance.revenus : finance.depenses;
  const api = revenue ? finance.revenusApi : finance.depensesApi;
  const currency = finance.settings.currency;
  const [dialog, setDialog] = useState({ open: false, initial: null });
  const sortedItems = useMemo(
    () => [...items].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [items],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={revenue ? 'Tes entrées' : 'Tes sorties'}
        title={revenue ? 'Revenus' : 'Dépenses'}
        subtitle={revenue ? 'Enregistre tes encaissements et suis les factures en attente.' : 'Suis tes dépenses perso et pro par catégorie.'}
        actions={
          <Button onClick={() => setDialog({ open: true, initial: null })}>
            <Plus className="h-3.5 w-3.5" />
            {revenue ? 'Ajouter un revenu' : 'Ajouter une dépense'}
          </Button>
        }
      />
      <Panel title="Tous les mouvements" subtitle={`${sortedItems.length} opération(s) enregistrée(s)`} bodyClassName="overflow-x-auto">
        {finance.loading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((index) => <div key={index} className="h-12 animate-pulse rounded-xl bg-secondary" />)}
          </div>
        ) : sortedItems.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">Ajoute un premier mouvement pour commencer.</p>
        ) : (
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                <th className="py-2 pr-3 font-medium">{revenue ? 'Source' : 'Libellé'}</th>
                <th className="py-2 pr-3 font-medium">Date</th>
                <th className="py-2 pr-3 font-medium">Catégorie</th>
                <th className="py-2 pr-3 font-medium">Périmètre</th>
                {revenue && <th className="py-2 pr-3 font-medium">Statut</th>}
                <th className="py-2 pr-3 text-right font-medium">Montant</th>
                <th className="py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sortedItems.map((item) => {
                const label = revenue ? item.source : item.label;
                return (
                  <tr key={item.id}>
                    <td className="py-3 pr-3 text-xs font-medium">{label}</td>
                    <td className="py-3 pr-3 text-xs text-muted-foreground">{formatDate(item.date)}</td>
                    <td className="py-3 pr-3 text-xs text-muted-foreground">{item.category}</td>
                    <td className="py-3 pr-3"><Pill tone="neutral">{item.scope === 'pro' ? 'Pro' : 'Perso'}</Pill></td>
                    {revenue && (
                      <td className="py-3 pr-3">
                        <Pill tone={item.status === 'recu' ? 'income' : item.status === 'en_retard' ? 'expense' : 'warn'}>
                          {item.status === 'recu' ? 'Encaissé' : item.status === 'en_retard' ? 'En retard' : 'En attente'}
                        </Pill>
                      </td>
                    )}
                    <td className="py-3 pr-3 text-right text-xs font-semibold tnum">{formatCurrency(item.amount, currency)}</td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" aria-label="Modifier" onClick={() => setDialog({ open: true, initial: item })} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-secondary">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Supprimer"
                          onClick={() => {
                            if (!window.confirm(`Supprimer « ${label} » ?`)) return;
                            api.remove(item.id);
                          }}
                          className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-expense/10 hover:text-expense"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Panel>
      <MovementDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((previous) => ({ ...previous, open }))}
        initial={dialog.initial}
        kind={kind}
        clients={finance.clients}
        onSubmit={(values) => dialog.initial?.id ? api.update(dialog.initial.id, values) : api.create(values)}
      />
    </div>
  );
}
