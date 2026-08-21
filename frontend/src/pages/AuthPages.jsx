import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, resetPasswordSchema } from 'shared';
import { Link } from 'react-router-dom';
import { apiPost } from '../lib/api';
import { Input, Button, Card } from '../components/ui';
import toast from 'react-hot-toast';

export function ForgotPasswordPage() {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({ resolver: zodResolver(forgotPasswordSchema) });
  const onSubmit = async (data) => {
    try {
      const res = await apiPost('/auth/forgot-password', data);
      toast.success(res.message || 'Check your email');
      if (res.resetToken) toast(`Dev token: ${res.resetToken}`, { duration: 10000 });
    } catch (err) { toast.error(err.message); }
  };
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md" title="Forgot password">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Email" type="email" {...register('email')} />
          <Button type="submit" className="w-full" disabled={isSubmitting}>Send reset link</Button>
        </form>
        <p className="mt-4 text-center text-sm"><Link to="/login" className="text-emerald-400">Back to login</Link></p>
      </Card>
    </div>
  );
}

export function ResetPasswordPage() {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({ resolver: zodResolver(resetPasswordSchema) });
  const onSubmit = async (data) => {
    try {
      await apiPost('/auth/reset-password', data);
      toast.success('Password reset');
    } catch (err) { toast.error(err.message); }
  };
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md" title="Reset password">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Reset token" {...register('token')} />
          <Input label="New password" type="password" {...register('password')} />
          <Button type="submit" className="w-full" disabled={isSubmitting}>Reset</Button>
        </form>
      </Card>
    </div>
  );
}
