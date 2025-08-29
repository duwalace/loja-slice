import SignupForm from '@/components/auth/signup-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Cadastro',
    description: 'Crie uma conta para pedir sua pizza favorita.',
};

export default function SignupPage() {
  return <SignupForm />;
}
