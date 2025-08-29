
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { useOrders } from '@/hooks/use-orders';
import { useCart } from '@/hooks/use-cart';
import type { Order } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { Loader2, ArrowLeft, CreditCard, Calendar, Lock, QrCode, Copy, Truck, Store, Clock } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';

const paymentFormSchema = z.object({
  cardNumber: z.string().refine((val) => /^\d{16}$/.test(val), { message: 'Número do cartão inválido.' }),
  expiryDate: z.string().refine((val) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(val), { message: 'Data de validade inválida (MM/AA).' }),
  cvv: z.string().refine((val) => /^\d{3}$/.test(val), { message: 'CVV inválido.' }),
});

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { orders, loading: ordersLoading, updateOrderStatus, updateOrderPaymentStatus, updateOrderPaymentMethod } = useOrders();
  const [order, setOrder] = useState<Order | null>(null);
  const [isPaid, setIsPaid] = useState(false);
  const { toast } = useToast();
  const { clearCart } = useCart();

  const form = useForm<z.infer<typeof paymentFormSchema>>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      cardNumber: '',
      expiryDate: '',
      cvv: '',
    },
  });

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
        if (foundOrder.status !== 'Pendente' && foundOrder.paymentStatus !== 'Pendente') {
          setIsPaid(true);
        }
      } else {
        toast({ title: 'Erro', description: 'Pedido não encontrado.', variant: 'destructive' });
        router.push('/');
      }
    }
  }, [orderId, orders, ordersLoading, router, toast]);

  const handleOnlinePayment = (method: 'Cartão de Crédito' | 'Pix') => {
    if (!order) return;
    
    updateOrderPaymentMethod(order.id, method);
    updateOrderPaymentStatus(order.id, 'Pago');
    updateOrderStatus(order.id, 'Em Preparo');
    clearCart();

    toast({
      title: 'Pagamento Aprovado!',
      description: 'Seu pedido está sendo preparado.',
    });
    setIsPaid(true);
  };

  const handlePayOnDelivery = () => {
    if (!order) return;

    const paymentMethod = order.deliveryMethod === 'Retirada na Loja' ? 'Pagar no Balcão' : 'Pagar na Entrega';
    const toastDescription = order.deliveryMethod === 'Retirada na Loja' 
      ? 'Seu pedido está sendo preparado para retirada. O pagamento será feito no balcão.'
      : 'Seu pedido está sendo preparado. O pagamento será feito na entrega.';

    updateOrderPaymentMethod(order.id, paymentMethod);
    updateOrderPaymentStatus(order.id, 'Pendente');
    updateOrderStatus(order.id, 'Em Preparo');
    clearCart();

    toast({
        title: 'Pedido Confirmado!',
        description: toastDescription,
    });
    setIsPaid(true);
  }
  
  const onCardSubmit = (values: z.infer<typeof paymentFormSchema>) => {
    console.log('Processing payment for:', values);
    handleOnlinePayment('Cartão de Crédito');
  };

  const onPixSubmit = () => {
    handleOnlinePayment('Pix');
  };

  const isLoading = authLoading || ordersLoading;

  if (isLoading || !order) {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
    );
  }
  
  const PizzaSliceIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C9.24 2 7 4.24 7 7c0 1.48.61 2.82 1.59 3.75L12 22l3.41-11.25C16.39 9.82 17 8.48 17 7c0-2.76-2.24-5-5-5zM9 8c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm3 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm0-4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
    </svg>
  );

  const pixCode = '00020126360014br.gov.bcb.pix0114+55119999999995204000053039865406123.455802BR5913NOME DO LOJISTA6009SAO PAULO62070503***6304E2D5';
  
  const isPickup = order.deliveryMethod === 'Retirada na Loja';

  return (
    <div className="flex min-h-screen flex-col items-center bg-muted/40 p-4 sm:p-8">
      <div className="w-full max-w-4xl">
         <div className="mb-4 flex justify-between items-center">
            <Link href="/" className="flex items-center space-x-2 text-primary">
                <PizzaSliceIcon className="h-8 w-8" />
                <span className="self-center text-2xl font-semibold whitespace-nowrap font-headline">Slice</span>
            </Link>
            <Button asChild variant="outline" size="sm">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Continuar Comprando
                </Link>
            </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">
              {isPaid ? 'Pedido Confirmado!' : 'Finalize seu Pedido'}
            </CardTitle>
            <CardDescription>
              {isPaid 
                ? `Obrigado pela sua compra, ${user?.displayName || user?.email}! Seu pedido #${order.id} está sendo preparado.`
                : 'Revise os detalhes do seu pedido e realize o pagamento.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-8">
            <div className="order-2 md:order-1">
              <h3 className="font-semibold text-lg mb-4">Resumo do Pedido</h3>
              <div className="space-y-3">
                {order.items.map(item => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{item.name} <span className="text-sm text-muted-foreground">x{item.quantity}</span></p>
                      <p className="text-sm text-muted-foreground">{item.details}</p>
                    </div>
                    <p>R${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>R${order.total.toFixed(2)}</span>
              </div>
               <Separator className="my-4" />
                <div>
                    <h4 className="font-semibold mb-2">{isPickup ? 'Retirada na Loja' : 'Endereço de Entrega'}</h4>
                    <p className="text-sm text-muted-foreground">{order.customer.address.street}</p>
                    {!isPickup && (
                        <p className="text-sm text-muted-foreground">{order.customer.address.city}, {order.customer.address.zip}</p>
                    )}
                </div>
            </div>
            <div className="order-1 md:order-2">
              {isPaid ? (
                 <div className="flex flex-col items-center justify-center h-full bg-green-50 rounded-lg p-8 text-center">
                    <svg className="w-16 h-16 text-green-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <h3 className="text-xl font-bold text-green-800">Pedido Realizado com Sucesso!</h3>
                    <p className="text-green-700 mt-2">Você pode acompanhar o status do seu pedido no seu perfil.</p>
                     {order.estimatedTime && (
                        <div className="mt-4 p-3 bg-primary/10 rounded-md border border-primary/20 w-full">
                           <div className="flex items-center justify-center gap-2">
                                <Clock className="h-5 w-5 text-primary" />
                                <p className="font-semibold text-primary">{order.estimatedTime}</p>
                           </div>
                        </div>
                    )}
                     <Button asChild className="mt-4">
                        <Link href="/">Voltar ao Início</Link>
                    </Button>
                </div>
              ) : (
                <>
                <h3 className="font-semibold text-lg mb-4">Pagamento</h3>
                 <Tabs defaultValue="credit-card" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="credit-card">Cartão de Crédito</TabsTrigger>
                        <TabsTrigger value="pix">Pix</TabsTrigger>
                        <TabsTrigger value="on-delivery">
                            {isPickup ? 'Pagar no Balcão' : 'Pagar na Entrega'}
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="credit-card">
                         <Form {...form}>
                            <form onSubmit={form.handleSubmit(onCardSubmit)} className="space-y-4 pt-4">
                                <FormField
                                control={form.control}
                                name="cardNumber"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Número do Cartão</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input placeholder="0000 0000 0000 0000" {...field} className="pl-9" />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                                />
                                <div className="flex gap-4">
                                    <FormField
                                        control={form.control}
                                        name="expiryDate"
                                        render={({ field }) => (
                                        <FormItem className="flex-1">
                                            <FormLabel>Validade</FormLabel>
                                            <FormControl>
                                            <div className="relative">
                                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input placeholder="MM/AA" {...field} className="pl-9" />
                                            </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="cvv"
                                        render={({ field }) => (
                                        <FormItem className="flex-1">
                                            <FormLabel>CVV</FormLabel>
                                            <FormControl>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input placeholder="123" {...field} className="pl-9" />
                                            </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                        )}
                                    />
                                </div>
                                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Pagar R${order.total.toFixed(2)}
                                </Button>
                            </form>
                        </Form>
                    </TabsContent>
                    <TabsContent value="pix">
                        <div className="flex flex-col items-center space-y-4 pt-4">
                             <p className="text-sm text-center text-muted-foreground">Escaneie o QR Code com o app do seu banco para pagar.</p>
                             <div className="p-2 border rounded-md">
                                <Image src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=example" alt="PIX QR Code" width={200} height={200} data-ai-hint="qr code" />
                             </div>
                              <div className="w-full">
                                <Label htmlFor="pix-code">Ou copie o código abaixo:</Label>
                                <div className="flex items-center gap-2 mt-1">
                                    <Input id="pix-code" readOnly value={pixCode} className="text-xs" />
                                    <Button variant="outline" size="icon" onClick={() => {
                                        navigator.clipboard.writeText(pixCode);
                                        toast({ title: "Copiado!", description: "Código PIX copiado para a área de transferência." });
                                    }}>
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                             </div>
                             <Button onClick={onPixSubmit} className="w-full">
                                Já paguei! Finalizar Pedido
                             </Button>
                        </div>
                    </TabsContent>
                     <TabsContent value="on-delivery">
                        <div className="flex flex-col items-center space-y-4 pt-4 text-center">
                             {isPickup ? (
                                <Store className="h-16 w-16 text-muted-foreground" />
                             ) : (
                                <Truck className="h-16 w-16 text-muted-foreground" />
                             )}
                             <h4 className="font-semibold text-lg">{isPickup ? 'Pague no Balcão' : 'Pague na Entrega'}</h4>
                             <p className="text-sm text-muted-foreground">
                                {isPickup 
                                    ? 'Você pode pagar com cartão de crédito, débito ou dinheiro quando for retirar seu pedido.'
                                    : 'Você pode pagar com cartão de crédito, débito ou dinheiro quando o entregador chegar.'}
                             </p>
                             <Button onClick={handlePayOnDelivery} className="w-full">
                                Confirmar Pedido
                             </Button>
                        </div>
                    </TabsContent>
                 </Tabs>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

