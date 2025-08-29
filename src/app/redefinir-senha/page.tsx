import ResetPasswordForm from '@/components/auth/reset-password-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Redefinir Senha',
    description: 'Redefina sua senha para acessar sua conta.',
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
