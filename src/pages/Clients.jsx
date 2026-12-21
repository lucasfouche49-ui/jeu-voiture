import { useEffect, useMemo, useState } from 'react';
import { Mail, Pencil, Plus, Trash2, MailWarning } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Panel from '@/components/Panel';
import Pill from '@/components/Pill';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useFinance } from '@/hooks/useFinance';
import { formatCurrency, formatDate, toNumber } from '@/lib/format';
import { clientDependency } from '@/lib/insights';
import { clientBreakdown } from '@/lib/finance';

function ClientDialog({ open, onOpenChange, initial, onSubmit }) {
  const [form, setForm] = useState({ name: '', email: '', payment_terms: 30 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      name: initial?.name || '',
      email: initial?.email || '',
      payment_terms: initial?.payment_terms ?? 30,
    });
  }, [open, initial]);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        email: form.email.trim(),
        payment_terms: toNumber(form.payment_terms),
        is_demo: false,
      });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg">{initial ? 'Modifier le client' : 'Nouveau client'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label htmlFor="client-name" className="text-xs text-muted-foreground">Nom</Label>
            <Input id="client-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </div>
          <div>
            <Label htmlFor="client-email" className="text-xs text-muted-foreground">Email</Label>
            <Input id="client-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="contact@exemple.fr" />
          </div>
          <div>
            <Label htmlFor="client-terms" className="text-xs text-muted-foreground">Délai de paiement (jours)</Label>
            <Input id="client-terms" type="number" min="0" value={form.payment_terms} onChange={(event) => setForm({ ...form, payment_terms: event.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Clients() {
  const finance = useFinance();
  const [dialog, setDialog] = useState({ open: false, initial: null });
  const currency = finance.settings.currency;

  const rows = useMemo(() => {
    const stats = clientBreakdown(finance.revenus, finance.clients);
    const known = new Set(stats.map((stat) => stat.name));
    const extra = finance.clients
      .filter((client) => !known.has(client.name))
      .map((client) => ({
        name: client.name, total: 0, share: 0, pending: 0, late: 0, lateCount: 0, averageLate: 0,
      }));
    return [...stats, ...extra].map((stat) => {
      const record = finance.clients.find((client) => client.name === stat.name);
      const pendingItems = finance.revenus.filter((revenue) => revenue.source === stat.name && revenue.status !== 'recu');
      return { ...stat, record, pendingItems };
    });
  }, [finance.revenus, finance.clients]);

  const alert = clientDependency(finance.revenus, finance.clients);

  const relance = (row) => {
    const subject = encodeURIComponent('Petit rappel de facture');
    const body = encodeURIComponent(
      `Bonjour,\n\nJe me permets un rappel concernant ${row.pendingItems.length} facture(s) en attente pour un total de ${formatCurrency(row.pending, currency)}.\nPourriez-vous me confirmer la date de règlement ?\n\nBien à vous,\n`,
    );
    return `mailto:${row.record?.email || ''}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Qui te fait vivre"
        title="Clients & impayés"
        subtitle="Ta dépendance à chaque client, ce qui reste à encaisser et ton retard moyen par client."
        actions={
          <button
            type="button"
            onClick={() => setDialog({ open: true, initial: null })}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" /> Nouveau client
          </button>
        }
      />

      {alert && (
        <div className="flex gap-2.5 rounded-2xl border border-expense/30 bg-expense/10 px-4 py-3 text-xs leading-relaxed text-expense">
          <MailWarning className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{alert.message}</p>
        </div>
      )}

      <Panel title="Tes clients" subtitle="Sur l'ensemble de tes revenus enregistrés" bodyClassName="overflow-x-auto">
        {finance.loading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((index) => <div key={index} className="h-12 animate-pulse rounded-xl bg-secondary" />)}
          </div>
        ) : rows.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">Ajoute un client pour suivre sa part et ses retards.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                <th className="py-2 pr-3 font-medium">Client</th>
                <th className="py-2 pr-3 font-medium">Part</th>
                <th className="py-2 pr-3 text-right font-medium">Encaissé</th>
                <th className="py-2 pr-3 text-right font-medium">En attente</th>
                <th className="py-2 pr-3 text-right font-medium">Retard moyen</th>
                <th className="py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.name} className="group">
                  <td className="py-3 pr-3">
                    <p className="text-[13px] font-medium">{row.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {row.record?.email || 'sans email'}
                      {row.record ? ` · ${row.record.payment_terms ?? 30} j` : ''}
                    </p>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
                        <div
                          className={row.share > 40 ? 'h-full rounded-full bg-expense' : 'h-full rounded-full bg-income'}
                          style={{ width: `${Math.min(row.share, 100)}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-muted-foreground tnum">{Math.round(row.share)} %</span>
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-right text-xs font-medium tnum">{formatCurrency(row.total, currency)}</td>
                  <td className="py-3 pr-3 text-right text-xs tnum">
                    {row.pending ? <Pill tone="warn">{formatCurrency(row.pending, currency)}</Pill> : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="py-3 pr-3 text-right text-xs tnum">
                    {row.averageLate ? <span className="text-expense">{row.averageLate} j</span> : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-1">
                      {row.pendingItems.length > 0 && (
                        <a
                          href={relance(row)}
                          className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground"
                        >
                          <Mail className="h-3 w-3" /> Relancer
                        </a>
                      )}
                      <button type="button" onClick={() => setDialog({ open: true, initial: row.record || { name: row.name } })} aria-label="Modifier" className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-secondary">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {row.record && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Supprimer le client « ${row.record.name} » ?`)) return;
                            await finance.clientsApi.remove(row.record.id);
                          }}
                          aria-label="Supprimer"
                          className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-expense/10 hover:text-expense"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>

      <Panel title="Dernières factures en attente" subtitle="Triées de la plus ancienne à la plus récente">
        {finance.revenus.filter((revenue) => revenue.status !== 'recu').length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">Rien en attente. Tout est encaissé.</p>
        ) : (
          <ul className="divide-y divide-border">
            {finance.revenus
              .filter((revenue) => revenue.status !== 'recu')
              .sort((a, b) => new Date(a.date) - new Date(b.date))
              .slice(0, 6)
              .map((revenue) => (
                <li key={revenue.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{revenue.source}</p>
                    <p className="text-[11px] text-muted-foreground">{formatDate(revenue.date)} · {revenue.note || revenue.category}</p>
                  </div>
                  <span className="text-xs font-semibold tnum">{formatCurrency(revenue.amount, currency)}</span>
                  <Pill tone={revenue.status === 'en_retard' ? 'expense' : 'warn'}>
                    {revenue.status === 'en_retard' ? 'En retard' : 'En attente'}
                  </Pill>
                </li>
              ))}
          </ul>
        )}
      </Panel>

      <ClientDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
        initial={dialog.initial}
        onSubmit={(values) =>
          dialog.initial?.id
            ? finance.clientsApi.update(dialog.initial.id, values)
            : finance.clientsApi.create(values)
        }
      />
    </div>
  );
}
