import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { groupSchema, groupExpenseSchema } from 'shared';
import { apiGet, apiPost } from '../lib/api';
import { formatCurrency } from '../lib/utils';
import { Card, Button, Input, PageHeader, Loading, Empty } from '../components/ui';
import { useState } from 'react';

export default function GroupsPage() {
  const [selected, setSelected] = useState(null);
  const qc = useQueryClient();
  const { data: groups, isLoading } = useQuery({ queryKey: ['groups'], queryFn: () => apiGet('/groups') });
  const { data: expenses } = useQuery({ queryKey: ['group-expenses', selected], queryFn: () => apiGet(`/groups/${selected}/expenses`), enabled: !!selected });
  const { data: balances } = useQuery({ queryKey: ['group-balances', selected], queryFn: () => apiGet(`/groups/${selected}/balances`), enabled: !!selected });
  const gForm = useForm({ resolver: zodResolver(groupSchema) });
  const eForm = useForm({ resolver: zodResolver(groupExpenseSchema), defaultValues: { splitType: 'equal', date: new Date().toISOString().slice(0, 10) } });

  const createGroup = useMutation({ mutationFn: (d) => apiPost('/groups', d), onSuccess: () => qc.invalidateQueries({ queryKey: ['groups'] }) });
  const addExpense = useMutation({ mutationFn: (d) => apiPost(`/groups/${selected}/expenses`, { ...d, amount: Number(d.amount), paidBy: d.paidBy }), onSuccess: () => qc.invalidateQueries({ queryKey: ['group-expenses', selected] }) });

  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="Shared Expenses" />
      <Card className="mb-4"><form onSubmit={gForm.handleSubmit((d) => createGroup.mutate(d))} className="flex gap-2"><Input placeholder="Group name" {...gForm.register('name')} /><Button type="submit">Create Group</Button></form></Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Groups">{!groups?.length ? <Empty /> : groups.map(g => (
          <button key={g._id} type="button" onClick={() => setSelected(g._id)} className={`mb-2 block w-full rounded-xl p-3 text-left text-sm font-medium ${selected===g._id?'bg-emerald-500/15 text-emerald-300':'text-slate-300 hover:bg-slate-800/80'}`}>{g.name}</button>
        ))}</Card>
        {selected && (
          <div>
            <Card title="Add Expense" className="mb-4"><form onSubmit={eForm.handleSubmit((d) => addExpense.mutate(d))} className="grid gap-2">
              <Input {...eForm.register('description')} placeholder="Description" /><Input type="number" {...eForm.register('amount', { valueAsNumber: true })} placeholder="Amount" />
              <Input {...eForm.register('paidBy')} placeholder="Your user ID" /><Button type="submit">Add</Button>
            </form></Card>
            <Card title="Expenses">{expenses?.map(e=><div key={e._id} className="flex justify-between py-1 text-sm"><span>{e.description}</span><span>{formatCurrency(e.amount)}</span></div>)}</Card>
            <Card title="Balances" className="mt-4"><pre className="text-xs">{JSON.stringify(balances, null, 2)}</pre></Card>
          </div>
        )}
      </div>
    </div>
  );
}
