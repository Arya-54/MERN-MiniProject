import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { transactionSchema } from 'shared';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost, apiPut } from '../lib/api';
import { Input, Select, Button, Card, PageHeader, Loading } from '../components/ui';
import toast from 'react-hot-toast';

export default function TransactionFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: tx, isLoading: loadingTx } = useQuery({
    queryKey: ['transaction', id],
    queryFn: () => apiGet(`/transactions/${id}`),
    enabled: isEdit,
  });
  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: () => apiGet('/accounts') });
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: () => apiGet('/categories') });

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(transactionSchema),
    values: tx ? {
      ...tx,
      categoryId: tx.categoryId?._id || tx.categoryId || '',
      accountId: tx.accountId?._id || tx.accountId,
      toAccountId: tx.toAccountId?._id || tx.toAccountId || '',
      date: tx.date?.slice?.(0, 10) || tx.date,
    } : { type: 'expense', date: new Date().toISOString().slice(0, 10), amount: 0, accountId: accounts?.[0]?._id || '' },
  });

  const type = watch('type');

  const save = useMutation({
    mutationFn: (data) => isEdit ? apiPut(`/transactions/${id}`, data) : apiPost('/transactions', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(isEdit ? 'Updated' : 'Created');
      navigate('/transactions');
    },
    onError: (e) => toast.error(e.message),
  });

  if (isEdit && loadingTx) return <Loading />;

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit Transaction' : 'Add Transaction'} />
      <Card className="max-w-lg">
        <form onSubmit={handleSubmit((d) => save.mutate({ ...d, amount: Number(d.amount), categoryId: d.categoryId || undefined, toAccountId: d.toAccountId || undefined }))} className="space-y-4">
          <Select label="Type" {...register('type')} error={errors.type?.message}>
            <option value="income">Income</option><option value="expense">Expense</option><option value="transfer">Transfer</option>
          </Select>
          <Input label="Amount" type="number" step="0.01" {...register('amount', { valueAsNumber: true })} error={errors.amount?.message} />
          <Input label="Date" type="date" {...register('date')} error={errors.date?.message} />
          <Input label="Description" {...register('description')} />
          <Select label="Account" {...register('accountId')} error={errors.accountId?.message}>
            <option value="">Select account</option>
            {(accounts || []).map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
          </Select>
          {type === 'transfer' && (
            <Select label="To Account" {...register('toAccountId')}>
              <option value="">Select account</option>
              {(accounts || []).map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
            </Select>
          )}
          {type !== 'transfer' && (
            <Select label="Category" {...register('categoryId')}>
              <option value="">None</option>
              {(categories || []).filter((c) => c.type === (type === 'income' ? 'income' : 'expense')).map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </Select>
          )}
          <Input label="Notes" {...register('notes')} />
          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>Save</Button>
            <Button variant="secondary" onClick={() => navigate('/transactions')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
