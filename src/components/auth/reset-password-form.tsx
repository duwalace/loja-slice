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
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

const formSchema = z.object({
  email: z.string().email({ message: 'Por favor, insira um email válido.' }),
});

export default function ResetPasswordForm() {
  const { toast } = useToast();
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
        await sendPasswordResetEmail(auth, values.email);
        toast({
            title: 'Email de redefinição enviado!',
            description: 'Verifique sua caixa de entrada para redefinir sua senha.',
        });
        router.push('/login');
    } catch (error: any) {
        console.error("Erro ao redefinir senha:", error);
        toast({
            title: 'Erro',
            description: 'Ocorreu um erro ao tentar enviar o email de redefinição.',
            variant: 'destructive',
        });
    }
  }

  return (
    <AuthCard
      title="Redefinir sua senha"
      description="Enviaremos um link para seu email para você poder escolher uma nova senha."
      footerLabel="Lembrou sua senha?"
      footerLink="/login"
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
                  <Input placeholder="seu@email.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enviar link de redefinição
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
