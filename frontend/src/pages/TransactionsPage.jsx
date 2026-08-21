import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { apiGet, apiDelete } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/utils';
import { Button, Card, Loading, Empty, PageHeader, Input } from '../components/ui';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function TransactionsPage() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || '');
  const qc = useQueryClient();
  const filters = { page: params.get('page') || 1, search: params.get('search') || '', type: params.get('type') || '' };

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => apiGet('/transactions', filters),
  });

  const del = useMutation({
    mutationFn: (id) => apiDelete(`/transactions/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['transactions'] }); toast.success('Deleted'); },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) return <Loading />;

  return (
    <div>
      <PageHeader title="Transactions" action={<Link to="/transactions/new"><Button>Add Transaction</Button></Link>} />
      <Card className="mb-4">
        <div className="flex flex-wrap gap-3">
          <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
          <select className="min-h-10 rounded-xl border border-slate-700/90 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/10" value={filters.type} onChange={(e) => setParams({ ...Object.fromEntries(params), type: e.target.value, page: 1 })}>
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
            <option value="transfer">Transfer</option>
          </select>
          <Button variant="secondary" onClick={() => setParams({ page: 1, search, type: filters.type })}>Filter</Button>
        </div>
      </Card>
      {!data?.items?.length ? <Empty message="No transactions" /> : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-800 text-left text-xs uppercase tracking-wide text-slate-500"><th className="px-3 py-3">Date</th><th className="px-3 py-3">Description</th><th className="px-3 py-3">Type</th><th className="px-3 py-3">Amount</th><th className="px-3 py-3"></th></tr></thead>
              <tbody>
                {data.items.map((t) => (
                  <tr key={t._id} className="border-b border-slate-800/50">
                    <td className="whitespace-nowrap px-3 py-3 text-slate-400">{formatDate(t.date)}</td>
                    <td className="px-3 py-3 font-medium text-slate-200">{t.description || '—'}</td>
                    <td className="px-3 py-3 capitalize text-slate-400">{t.type}</td>
                    <td className={`px-3 py-3 font-semibold ${t.type === 'income' ? 'text-green-400' : t.type === 'expense' ? 'text-red-400' : 'text-blue-400'}`}>{formatCurrency(t.amount)}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      <Link to={`/transactions/${t._id}`} className="text-emerald-400">Edit</Link>
                      <button type="button" className="text-red-400" onClick={() => del.mutate(t._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-between text-sm text-slate-400">
            <span>Page {data.page} of {data.pages}</span>
            <div className="space-x-2">
              <Button variant="secondary" disabled={data.page <= 1} onClick={() => setParams({ ...Object.fromEntries(params), page: data.page - 1 })}>Prev</Button>
              <Button variant="secondary" disabled={data.page >= data.pages} onClick={() => setParams({ ...Object.fromEntries(params), page: data.page + 1 })}>Next</Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
