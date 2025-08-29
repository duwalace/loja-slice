import LoginForm from '@/components/auth/login-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Login',
    description: 'Acesse sua conta para pedir sua pizza favorita.',
};

export default function LoginPage() {
  return <LoginForm />;
}
