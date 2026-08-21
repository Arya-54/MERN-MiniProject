import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../lib/api';
import { formatCurrency, formatPercent } from '../lib/utils';
import { Card, StatCard, Loading, PageHeader } from '../components/ui';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

export default function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: () => apiGet('/dashboard') });
  if (isLoading) return <Loading />;

  const trendMap = {};
  (data?.trends || []).forEach((t) => {
    const key = `${t._id.year}-${t._id.month}`;
    if (!trendMap[key]) trendMap[key] = { name: `${t._id.month}/${t._id.year}` };
    trendMap[key][t._id.type] = t.total;
  });
  const chartData = Object.values(trendMap);

  return (
    <div>
      <PageHeader title="Dashboard" />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Balance" value={formatCurrency(data.totalBalance)} />
        <StatCard label="Income (month)" value={formatCurrency(data.income)} color="text-green-400" />
        <StatCard label="Expenses (month)" value={formatCurrency(data.expenses)} color="text-red-400" />
        <StatCard label="Savings Rate" value={formatPercent(data.savingsRate)} sub={formatCurrency(data.savings)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Income vs Expense">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#1e293b" strokeDasharray="4 4" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} /><Tooltip cursor={{ fill: 'rgba(51, 65, 85, 0.2)' }} contentStyle={{ background: '#111c2d', border: '1px solid #334155', borderRadius: 12, color: '#e2e8f0' }} /><Legend iconType="circle" wrapperStyle={{ color: '#94a3b8', fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="income" name="Income" fill="#34d399" radius={[5, 5, 0, 0]} maxBarSize={28} /><Bar dataKey="expense" name="Expenses" fill="#fb7185" radius={[5, 5, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Recent Transactions">
          <ul className="space-y-2">
            {(data.recentTransactions || []).map((t) => (
              <li key={t._id} className="flex justify-between text-sm">
                <span>{t.description || t.type}</span>
                <span className={t.type === 'income' ? 'text-green-400' : t.type === 'expense' ? 'text-red-400' : 'text-blue-400'}>
                  {formatCurrency(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="Budgets">
          {(data.budgets || []).slice(0, 3).map((b) => (
            <div key={b._id} className="mb-2">
              <div className="flex justify-between text-sm"><span>{b.name}</span><span>{b.progress}%</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-2 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ width: `${Math.min(100, b.progress)}%` }} /></div>
            </div>
          ))}
        </Card>
        <Card title="Upcoming Bills">
          {(data.upcomingBills || []).map((b) => (
            <div key={b._id} className="flex justify-between text-sm py-1"><span>{b.name}</span><span>{formatCurrency(b.amount)}</span></div>
          ))}
        </Card>
        <Card title="Account Balances">
          {(data.accounts || []).map((a) => (
            <div key={a._id} className="flex justify-between text-sm py-1"><span>{a.name}</span><span>{formatCurrency(a.balance)}</span></div>
          ))}
        </Card>
      </div>
    </div>
  );
}
