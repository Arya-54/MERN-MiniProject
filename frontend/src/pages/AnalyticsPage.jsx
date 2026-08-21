import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../lib/api';
import { formatCurrency, formatPercent } from '../lib/utils';
import { Card, StatCard, Loading, PageHeader } from '../components/ui';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#10b981', '#3b82f6', '#f97316', '#ec4899', '#a855f7', '#ef4444'];

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery({ queryKey: ['analytics'], queryFn: () => apiGet('/analytics') });
  if (isLoading) return <Loading />;
  const pieData = (data.byCategory || []).slice(0, 6).map((c, i) => ({ name: c._id?.slice?.(-4) || 'Other', value: c.total, fill: COLORS[i % COLORS.length] }));

  return (
    <div>
      <PageHeader title="Analytics" />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Income" value={formatCurrency(data.income)} color="text-green-400" />
        <StatCard label="Expenses" value={formatCurrency(data.expenses)} color="text-red-400" />
        <StatCard label="Savings Rate" value={formatPercent(data.savingsRate)} />
        <StatCard label="Avg Expense" value={formatCurrency(data.avgExpense)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Category Breakdown">
          <ResponsiveContainer width="100%" height={300}><PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={58} outerRadius={94} paddingAngle={3} stroke="#0f1b2d" strokeWidth={3}>{pieData.map((e,i)=><Cell key={i} fill={e.fill}/>)}</Pie><Tooltip contentStyle={{ background: '#111c2d', border: '1px solid #334155', borderRadius: 12, color: '#e2e8f0' }} /><Legend iconType="circle" wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} /></PieChart></ResponsiveContainer>
        </Card>
        <Card title="Largest Transactions">
          <ul className="space-y-2">{(data.largestTransactions||[]).map(t=>(
            <li key={t._id} className="flex justify-between text-sm"><span>{t.description||'—'}</span><span>{formatCurrency(t.amount)}</span></li>
          ))}</ul>
        </Card>
      </div>
    </div>
  );
}
