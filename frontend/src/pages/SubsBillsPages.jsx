import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { subscriptionSchema, billSchema } from 'shared';
import { apiGet, apiPost, apiDelete } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/utils';
import { Card, Button, Input, Select, PageHeader, Loading, Empty } from '../components/ui';

export function SubscriptionsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['subscriptions'], queryFn: () => apiGet('/subscriptions') });
  const form = useForm({ resolver: zodResolver(subscriptionSchema), defaultValues: { billingCycle: 'monthly', status: 'active', nextBillingDate: new Date().toISOString().slice(0, 10) } });
  const save = useMutation({ mutationFn: (d) => apiPost('/subscriptions', { ...d, amount: Number(d.amount) }), onSuccess: () => qc.invalidateQueries({ queryKey: ['subscriptions'] }) });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/subscriptions/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['subscriptions'] }) });
  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="Subscriptions" />
      <Card className="mb-4"><form onSubmit={form.handleSubmit((d) => save.mutate(d))} className="grid gap-3 sm:grid-cols-4">
        <Input label="Name" {...form.register('name')} /><Input label="Amount" type="number" {...form.register('amount', { valueAsNumber: true })} />
        <Select label="Cycle" {...form.register('billingCycle')}>{['monthly','yearly','weekly','quarterly'].map(c=><option key={c}>{c}</option>)}</Select>
        <Input label="Next billing" type="date" {...form.register('nextBillingDate')} /><Button type="submit">Add</Button>
      </form></Card>
      {!data?.length ? <Empty /> : data.map(s => (
        <Card key={s._id} className="mb-2 flex justify-between"><span>{s.name} · {s.billingCycle} · {formatDate(s.nextBillingDate)}</span><span>{formatCurrency(s.amount)} <Button variant="danger" onClick={() => remove.mutate(s._id)}>Delete</Button></span></Card>
      ))}
    </div>
  );
}

export function BillsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['bills'], queryFn: () => apiGet('/bills') });
  const form = useForm({ resolver: zodResolver(billSchema), defaultValues: { status: 'pending', dueDate: new Date().toISOString().slice(0, 10) } });
  const save = useMutation({ mutationFn: (d) => apiPost('/bills', { ...d, amount: Number(d.amount) }), onSuccess: () => qc.invalidateQueries({ queryKey: ['bills'] }) });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/bills/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['bills'] }) });
  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="Bills" />
      <Card className="mb-4"><form onSubmit={form.handleSubmit((d) => save.mutate(d))} className="grid gap-3 sm:grid-cols-4">
        <Input label="Name" {...form.register('name')} /><Input label="Amount" type="number" {...form.register('amount', { valueAsNumber: true })} />
        <Input label="Due date" type="date" {...form.register('dueDate')} /><Button type="submit">Add</Button>
      </form></Card>
      {!data?.length ? <Empty /> : data.map(b => (
        <Card key={b._id} className="mb-2 flex justify-between"><span>{b.name} · {b.status} · due {formatDate(b.dueDate)}</span><span>{formatCurrency(b.amount)} <Button variant="danger" onClick={() => remove.mutate(b._id)}>Delete</Button></span></Card>
      ))}
    </div>
  );
}
