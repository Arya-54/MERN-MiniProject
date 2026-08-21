import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { goalSchema, goalContributionSchema } from 'shared';
import { apiGet, apiPost, apiDelete } from '../lib/api';
import { formatCurrency, formatPercent } from '../lib/utils';
import { Card, Button, Input, PageHeader, Loading, Empty } from '../components/ui';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function GoalsPage() {
  const [contribId, setContribId] = useState(null);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['goals'], queryFn: () => apiGet('/goals') });
  const form = useForm({ resolver: zodResolver(goalSchema) });
  const cForm = useForm({ resolver: zodResolver(goalContributionSchema), defaultValues: { type: 'contribution' } });

  const save = useMutation({ mutationFn: (d) => apiPost('/goals', { ...d, targetAmount: Number(d.targetAmount) }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); form.reset(); toast.success('Created'); } });
  const contrib = useMutation({ mutationFn: ({ id, data }) => apiPost(`/goals/${id}/contribute`, data), onSuccess: () => { qc.invalidateQueries({ queryKey: ['goals'] }); setContribId(null); cForm.reset({ type: 'contribution' }); } });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/goals/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['goals'] }) });

  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="Savings Goals" />
      <Card className="mb-4" title="New Goal">
        <form onSubmit={form.handleSubmit((d) => save.mutate(d))} className="grid gap-3 sm:grid-cols-3">
          <Input label="Name" {...form.register('name')} />
          <Input label="Target" type="number" {...form.register('targetAmount', { valueAsNumber: true })} />
          <Input label="Target Date" type="date" {...form.register('targetDate')} />
          <Button type="submit">Create</Button>
        </form>
      </Card>
      {!data?.length ? <Empty /> : data.map((g) => (
        <Card key={g._id} className="mb-3">
          <div className="flex justify-between"><span className="font-semibold">{g.name}</span><span>{formatCurrency(g.currentAmount)} / {formatCurrency(g.targetAmount)}</span></div>
          <div className="mt-2 h-2 rounded bg-slate-800"><div className="h-2 rounded bg-emerald-500" style={{ width: `${g.progress || 0}%` }} /></div>
          <p className="text-xs text-slate-400">{formatPercent(g.progress || 0)} {g.isCompleted && '· Completed!'}</p>
          <div className="mt-2 flex gap-2">
            <Button variant="secondary" onClick={() => setContribId(g._id)}>Contribute</Button>
            <Button variant="danger" onClick={() => remove.mutate(g._id)}>Delete</Button>
          </div>
          {contribId === g._id && (
            <form onSubmit={cForm.handleSubmit((d) => contrib.mutate({ id: g._id, data: { ...d, amount: Number(d.amount) } }))} className="mt-3 flex gap-2">
              <Input type="number" {...cForm.register('amount', { valueAsNumber: true })} />
              <select {...cForm.register('type')} className="min-h-10 rounded-xl border border-slate-700/90 bg-slate-950/70 px-3 text-sm text-slate-100 outline-none focus:border-emerald-400"><option value="contribution">Add</option><option value="withdrawal">Withdraw</option></select>
              <Button type="submit">Save</Button>
            </form>
          )}
        </Card>
      ))}
    </div>
  );
}
