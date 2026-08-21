import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPut, apiPost } from '../lib/api';
import { Card, Button, PageHeader, Loading, Empty } from '../components/ui';

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['notifications'], queryFn: () => apiGet('/notifications') });
  const markAll = useMutation({ mutationFn: () => apiPut('/notifications/read-all'), onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) });
  const generate = useMutation({ mutationFn: () => apiPost('/notifications/generate'), onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) });
  const markOne = useMutation({ mutationFn: (id) => apiPut(`/notifications/${id}/read`), onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) });

  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="Notifications" action={<div className="flex gap-2"><Button variant="secondary" onClick={() => generate.mutate()}>Generate alerts</Button><Button onClick={() => markAll.mutate()}>Mark all read</Button></div>} />
      {!data?.length ? <Empty message="No notifications" /> : data.map(n => (
        <Card key={n._id} className={`mb-2 ${n.isRead ? 'opacity-60' : ''}`}>
          <div className="flex justify-between"><div><p className="font-medium">{n.title}</p><p className="text-sm text-slate-400">{n.message}</p></div>
          {!n.isRead && <Button variant="secondary" onClick={() => markOne.mutate(n._id)}>Read</Button>}</div>
        </Card>
      ))}
    </div>
  );
}
