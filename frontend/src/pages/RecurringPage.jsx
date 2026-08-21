import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { recurringSchema } from 'shared';
import { apiGet, apiPost, apiDelete } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/utils';
import { Card, Button, Input, Select, PageHeader, Loading, Empty } from '../components/ui';
import toast from 'react-hot-toast';

export default function RecurringPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['recurring'], queryFn: () => apiGet('/recurring') });
  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: () => apiGet('/accounts') });
  const form = useForm({ resolver: zodResolver(recurringSchema), defaultValues: { type: 'expense', recurrence: 'monthly', startDate: new Date().toISOString().slice(0, 10), isActive: true } });

  const save = useMutation({ mutationFn: (d) => apiPost('/recurring', { ...d, amount: Number(d.amount) }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['recurring'] }); toast.success('Created'); } });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/recurring/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['recurring'] }) });

  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="Recurring Transactions" />
      <Card className="mb-4" title="New Recurring">
        <form onSubmit={form.handleSubmit((d) => save.mutate(d))} className="grid gap-3 sm:grid-cols-3">
          <Select label="Type" {...form.register('type')}><option value="expense">Expense</option><option value="income">Income</option><option value="transfer">Transfer</option></Select>
          <Input label="Amount" type="number" {...form.register('amount', { valueAsNumber: true })} />
          <Select label="Recurrence" {...form.register('recurrence')}>{['daily','weekly','monthly','yearly'].map(r=><option key={r} value={r}>{r}</option>)}</Select>
          <Select label="Account" {...form.register('accountId')}>{(accounts||[]).map(a=><option key={a._id} value={a._id}>{a.name}</option>)}</Select>
          <Input label="Start" type="date" {...form.register('startDate')} />
          <Input label="Description" {...form.register('description')} />
          <Button type="submit">Create</Button>
        </form>
      </Card>
      {!data?.length ? <Empty /> : (
        <Card><ul className="divide-y divide-slate-800">{data.map(r => (
          <li key={r._id} className="flex justify-between py-2 text-sm">
            <span>{r.description || r.type} · {r.recurrence} · next {formatDate(r.nextRunDate)}</span>
            <span>{formatCurrency(r.amount)} <Button variant="danger" className="ml-2" onClick={() => remove.mutate(r._id)}>×</Button></span>
          </li>
        ))}</ul></Card>
      )}
    </div>
  );
}
