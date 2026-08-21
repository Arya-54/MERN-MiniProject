import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { accountSchema } from 'shared';
import { apiGet, apiPost, apiPut, apiDelete } from '../lib/api';
import { formatCurrency } from '../lib/utils';
import { Card, Button, Input, Select, PageHeader, Loading, Empty } from '../components/ui';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function AccountsPage() {
  const [editing, setEditing] = useState(null);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['accounts'], queryFn: () => apiGet('/accounts') });
  const form = useForm({ resolver: zodResolver(accountSchema), defaultValues: { type: 'bank', balance: 0, currency: 'USD' } });

  const save = useMutation({
    mutationFn: (d) => editing ? apiPut(`/accounts/${editing}`, d) : apiPost('/accounts', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['accounts'] }); setEditing(null); form.reset(); toast.success('Saved'); },
    onError: (e) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id) => apiDelete(`/accounts/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['accounts'] }); toast.success('Deleted'); },
  });

  if (isLoading) return <Loading />;

  return (
    <div>
      <PageHeader title="Accounts" />
      <Card className="mb-4" title={editing ? 'Edit Account' : 'New Account'}>
        <form onSubmit={form.handleSubmit((d) => save.mutate({ ...d, balance: Number(d.balance) }))} className="grid gap-3 sm:grid-cols-2">
          <Input label="Name" {...form.register('name')} />
          <Select label="Type" {...form.register('type')}>
            {['bank', 'cash', 'credit_card', 'wallet', 'investment', 'other'].map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <Input label="Balance" type="number" step="0.01" {...form.register('balance', { valueAsNumber: true })} />
          <Input label="Currency" {...form.register('currency')} />
          <Button type="submit">{editing ? 'Update' : 'Create'}</Button>
        </form>
      </Card>
      {!data?.length ? <Empty /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((a) => (
            <Card key={a._id}>
              <div className="flex justify-between"><h3 className="font-semibold">{a.name}</h3><span className="text-xs capitalize text-slate-400">{a.type}</span></div>
              <p className="mt-2 text-xl font-bold text-emerald-400">{formatCurrency(a.balance, a.currency)}</p>
              <div className="mt-3 flex gap-2">
                <Button variant="secondary" onClick={() => { setEditing(a._id); form.reset(a); }}>Edit</Button>
                <Button variant="danger" onClick={() => remove.mutate(a._id)}>Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
