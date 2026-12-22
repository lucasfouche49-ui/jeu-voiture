import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toNumber } from '@/lib/format';

function emptyGoal() {
  return { name: '', target_amount: '', current_amount: '', deadline: '' };
}

export default function GoalDialog({ open, onOpenChange, initial, onSubmit }) {
  const [form, setForm] = useState(emptyGoal);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(initial ? {
      name: initial.name || '',
      target_amount: initial.target_amount ?? '',
      current_amount: initial.current_amount ?? '',
      deadline: initial.deadline || '',
    } : emptyGoal());
  }, [open, initial]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        target_amount: toNumber(form.target_amount),
        current_amount: toNumber(form.current_amount),
      });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{initial ? 'Modifier l’objectif' : 'Nouvel objectif'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label htmlFor="goal-name">Nom</Label>
            <Input id="goal-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="goal-target">Montant visé</Label>
              <Input id="goal-target" type="number" min="0" step="0.01" value={form.target_amount} onChange={(event) => setForm({ ...form, target_amount: event.target.value })} required />
            </div>
            <div>
              <Label htmlFor="goal-current">Déjà mis de côté</Label>
              <Input id="goal-current" type="number" min="0" step="0.01" value={form.current_amount} onChange={(event) => setForm({ ...form, current_amount: event.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="goal-deadline">Échéance</Label>
            <Input id="goal-deadline" type="date" value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} />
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
