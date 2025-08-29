import AdminLoginForm from '@/components/auth/admin-login-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Admin Login',
    description: 'Acesse o painel de administração da Slice.',
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
