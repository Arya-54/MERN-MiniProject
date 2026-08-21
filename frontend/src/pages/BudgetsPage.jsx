import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { budgetSchema } from 'shared';
import { apiGet, apiPost, apiDelete } from '../lib/api';
import { formatCurrency, formatPercent } from '../lib/utils';
import { Card, Button, Input, Select, PageHeader, Loading, Empty } from '../components/ui';
import toast from 'react-hot-toast';

export default function BudgetsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['budgets'], queryFn: () => apiGet('/budgets') });
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: () => apiGet('/categories') });
  const form = useForm({ resolver: zodResolver(budgetSchema), defaultValues: { period: 'monthly', warningThreshold: 80 } });

  const save = useMutation({
    mutationFn: (d) => apiPost('/budgets', { ...d, amount: Number(d.amount), categoryId: d.categoryId || undefined }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['budgets'] }); form.reset({ period: 'monthly', warningThreshold: 80 }); toast.success('Created'); },
  });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/budgets/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }) });

  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="Budgets" />
      <Card className="mb-4" title="New Budget">
        <form onSubmit={form.handleSubmit((d) => save.mutate(d))} className="grid gap-3 sm:grid-cols-3">
          <Input label="Name" {...form.register('name')} />
          <Input label="Amount" type="number" {...form.register('amount', { valueAsNumber: true })} />
          <Select label="Category" {...form.register('categoryId')}><option value="">All</option>{(categories||[]).filter(c=>c.type==='expense').map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</Select>
          <Button type="submit">Create</Button>
        </form>
      </Card>
      {!data?.length ? <Empty /> : data.map((b) => (
        <Card key={b._id} className="mb-3">
          <div className="flex justify-between"><span className="font-semibold">{b.name}</span><span>{formatCurrency(b.spent)} / {formatCurrency(b.amount)}</span></div>
          <div className="mt-2 h-2 rounded bg-slate-800"><div className={`h-2 rounded ${b.isOver ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, b.progress)}%` }} /></div>
          <p className="mt-1 text-xs text-slate-400">{formatPercent(b.progress)} · Remaining {formatCurrency(b.remaining)}</p>
          <Button variant="danger" className="mt-2" onClick={() => remove.mutate(b._id)}>Delete</Button>
        </Card>
      ))}
    </div>
  );
}
