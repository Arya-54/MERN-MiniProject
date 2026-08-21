import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateProfileSchema, changePasswordSchema } from 'shared';
import { useAuth } from '../context/AuthContext';
import { apiPut } from '../lib/api';
import { Card, Input, Button, PageHeader } from '../components/ui';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const profileForm = useForm({
    resolver: zodResolver(updateProfileSchema),
    values: { name: user?.name || '', currency: user?.currency || 'USD', timezone: user?.timezone || 'UTC' },
  });
  const passForm = useForm({ resolver: zodResolver(changePasswordSchema) });

  const saveProfile = profileForm.handleSubmit(async (data) => {
    try { await apiPut('/auth/profile', data); await refresh(); toast.success('Profile updated'); }
    catch (e) { toast.error(e.message); }
  });

  const savePassword = passForm.handleSubmit(async (data) => {
    try { await apiPut('/auth/change-password', data); passForm.reset(); toast.success('Password changed'); }
    catch (e) { toast.error(e.message); }
  });

  return (
    <div>
      <PageHeader title="Profile & Settings" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Profile">
          <form onSubmit={saveProfile} className="space-y-3">
            <Input label="Name" {...profileForm.register('name')} />
            <Input label="Currency" {...profileForm.register('currency')} />
            <Input label="Timezone" {...profileForm.register('timezone')} />
            <Button type="submit">Save profile</Button>
          </form>
        </Card>
        <Card title="Change Password">
          <form onSubmit={savePassword} className="space-y-3">
            <Input label="Current password" type="password" {...passForm.register('currentPassword')} />
            <Input label="New password" type="password" {...passForm.register('newPassword')} />
            <Button type="submit">Change password</Button>
          </form>
        </Card>
        <Card title="Account">
          <p className="text-sm text-slate-400">Email: {user?.email}</p>
          <p className="text-sm text-slate-400">Role: {user?.role}</p>
        </Card>
      </div>
    </div>
  );
}
