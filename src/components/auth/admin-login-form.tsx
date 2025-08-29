
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import AuthCard from './auth-card';
import Link from 'next/link';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

const formSchema = z.object({
  email: z.string().email({ message: 'Por favor, insira um email válido.' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres.' }),
});

export default function AdminLoginForm() {
  const { toast } = useToast();
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      // For admin login, we can use a hardcoded credential or a specific logic
      if (values.email !== 'admin@slice.com' || values.password !== 'admin123') {
        throw new Error('Credenciais de administrador inválidas.');
      }
      
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      
      toast({
        title: 'Login de Admin bem-sucedido!',
        description: 'Você será redirecionado para o dashboard.',
      });

      router.push('/admin/dashboard');

    } catch (error: any) {
      console.error("Erro de login de admin:", error);
      let description = 'Ocorreu um erro ao tentar fazer login como administrador.';
      if (error.message === 'Credenciais de administrador inválidas.' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        description = 'Email ou senha de administrador inválidos.';
      }
      toast({
        title: 'Erro de Login',
        description,
        variant: 'destructive',
      });
    }
  }

  return (
    <AuthCard
      title="Acesso Administrativo"
      description="Faça login para gerenciar a pizzaria Slice."
      footerLabel="Não é um administrador?"
      footerLink="/"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="admin@slice.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Senha</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Entrar no Painel
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
