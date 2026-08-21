import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { categorySchema } from 'shared';
import { apiGet, apiPost, apiDelete } from '../lib/api';
import { Card, Button, Input, Select, PageHeader, Loading, Empty } from '../components/ui';
import toast from 'react-hot-toast';

export default function CategoriesPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['categories'], queryFn: () => apiGet('/categories') });
  const form = useForm({ resolver: zodResolver(categorySchema), defaultValues: { type: 'expense', color: '#64748b', icon: 'circle' } });

  const save = useMutation({
    mutationFn: (d) => apiPost('/categories', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories'] }); form.reset({ type: 'expense', color: '#64748b', icon: 'circle' }); toast.success('Created'); },
  });
  const remove = useMutation({
    mutationFn: (id) => apiDelete(`/categories/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) return <Loading />;

  return (
    <div>
      <PageHeader title="Categories" />
      <Card className="mb-4" title="Add Category">
        <form onSubmit={form.handleSubmit((d) => save.mutate(d))} className="grid gap-3 sm:grid-cols-4">
          <Input label="Name" {...form.register('name')} />
          <Select label="Type" {...form.register('type')}><option value="income">Income</option><option value="expense">Expense</option></Select>
          <Input label="Color" {...form.register('color')} />
          <Button type="submit">Add</Button>
        </form>
      </Card>
      {!data?.length ? <Empty /> : (
        <Card>
          <ul className="divide-y divide-slate-800">
            {data.map((c) => (
              <li key={c._id} className="flex items-center justify-between py-2">
                <span><span className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: c.color }} />{c.name} <span className="text-xs text-slate-500">({c.type})</span></span>
                {!c.isDefault && <Button variant="danger" onClick={() => remove.mutate(c._id)}>Delete</Button>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
