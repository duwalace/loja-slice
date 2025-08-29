
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { useOrders } from '@/hooks/use-orders';
import type { Order } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const addressFormSchema = z.object({
  deliveryMethod: z.enum(['delivery', 'pickup'], { required_error: 'Por favor, selecione uma opção.' }),
  street: z.string(),
  city: z.string(),
  zip: z.string(),
}).refine((data) => {
    if (data.deliveryMethod === 'delivery') {
        return z.string().min(5, { message: 'Por favor, insira um endereço válido.' }).safeParse(data.street).success &&
               z.string().min(2, { message: 'Por favor, insira uma cidade válida.' }).safeParse(data.city).success &&
               z.string().refine((val) => /^\d{5}-?\d{3}$/.test(val), { message: 'CEP inválido (use XXXXX-XXX).' }).safeParse(data.zip).success;
    }
    return true;
}, {
    message: "Os campos de endereço são obrigatórios para entrega.",
    path: ["street"], 
});


export default function AddressPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { orders, loading: ordersLoading, updateOrderAddress, updateOrderDeliveryMethod } = useOrders();
  const [order, setOrder] = useState<Order | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof addressFormSchema>>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      deliveryMethod: 'delivery',
      street: '',
      city: '',
      zip: '',
    },
  });

  const deliveryMethod = form.watch('deliveryMethod');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (orderId && !ordersLoading) {
      const foundOrder = orders.find(o => o.id === orderId);
      if (foundOrder) {
        setOrder(foundOrder);
        form.reset({
            deliveryMethod: foundOrder.deliveryMethod === 'Entrega' ? 'delivery' : 'pickup',
            street: foundOrder.customer.address.street || '',
            city: foundOrder.customer.address.city || '',
            zip: foundOrder.customer.address.zip || '',
        });
      } else {
        toast({ title: 'Erro', description: 'Pedido não encontrado.', variant: 'destructive' });
        router.push('/');
      }
    }
  }, [orderId, orders, ordersLoading, router, toast, form]);

  const onSubmit = (values: z.infer<typeof addressFormSchema>) => {
    if (!order) return;
    
    updateOrderDeliveryMethod(order.id, values.deliveryMethod === 'delivery' ? 'Entrega' : 'Retirada na Loja');

    if (values.deliveryMethod === 'delivery') {
        const address = { street: values.street, city: values.city, zip: values.zip };
        updateOrderAddress(order.id, address);
    } else {
        const address = { street: 'Retirada na Loja', city: '', zip: '' };
        updateOrderAddress(order.id, address);
    }

    toast({
      title: 'Informações Salvas!',
      description: 'Você será redirecionado para o pagamento.',
    });
    router.push(`/checkout?orderId=${order.id}`);
  };
  
  const PizzaSliceIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C9.24 2 7 4.24 7 7c0 1.48.61 2.82 1.59 3.75L12 22l3.41-11.25C16.39 9.82 17 8.48 17 7c0-2.76-2.24-5-5-5zM9 8c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm3 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm0-4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
    </svg>
  );

  const isLoading = authLoading || ordersLoading;

  if (isLoading || !order) {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-muted/40 p-4 sm:p-8">
      <div className="w-full max-w-lg">
         <div className="mb-4 flex justify-between items-center">
            <Link href="/" className="flex items-center space-x-2 text-primary">
                <PizzaSliceIcon className="h-8 w-8" />
                <span className="self-center text-2xl font-semibold whitespace-nowrap font-headline">Slice</span>
            </Link>
            <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar ao Carrinho
            </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Entrega ou Retirada</CardTitle>
            <CardDescription>Como você gostaria de receber sua deliciosa pizza?</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                 <FormField
                  control={form.control}
                  name="deliveryMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Opção de Entrega</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione como receber seu pedido" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="delivery">Entrega em Domicílio</SelectItem>
                          <SelectItem value="pickup">Retirar na Loja</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {deliveryMethod === 'delivery' && (
                  <div className="space-y-4 pt-4 border-t">
                    <FormField
                      control={form.control}
                      name="street"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rua e Número</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: Rua da Pizzaria, 123" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cidade</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: São Paulo" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="zip"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CEP</FormLabel>
                          <FormControl>
                            <Input placeholder="XXXXX-XXX" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
                 <Button type="submit" className="w-full mt-4" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Continuar para o Pagamento
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
