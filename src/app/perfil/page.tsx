
'use client';

import { useEffect, useMemo } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useOrders } from '@/hooks/use-orders';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, ArrowLeft, Clock, Package, Bike, CheckCircle2, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const PizzaSliceIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C9.24 2 7 4.24 7 7c0 1.48.61 2.82 1.59 3.75L12 22l3.41-11.25C16.39 9.82 17 8.48 17 7c0-2.76-2.24-5-5-5zM9 8c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm3 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm0-4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
    </svg>
);


export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const { orders, loading: ordersLoading } = useOrders();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const userOrders = useMemo(() => {
    if (!user || !user.email) return [];
    return orders
      .filter(order => order.customer.email === user.email)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [orders, user]);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Pendente':
        return 'destructive';
      case 'Em Preparo':
        return 'secondary';
      case 'Saiu para Entrega':
        return 'default';
      case 'Concluído':
        return 'outline';
      case 'Cancelado':
        return 'secondary';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
        case 'Em Preparo':
            return <Package className="h-5 w-5 mr-2" />;
        case 'Saiu para Entrega':
            return <Bike className="h-5 w-5 mr-2" />;
        case 'Concluído':
            return <CheckCircle2 className="h-5 w-5 mr-2 text-green-500" />;
        case 'Cancelado':
            return <XCircle className="h-5 w-5 mr-2 text-muted-foreground" />;
        default:
            return <Clock className="h-5 w-5 mr-2" />;
    }
  }


  if (authLoading || ordersLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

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
        
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Olá, {user?.displayName || 'Cliente'}!</CardTitle>
                    <CardDescription>Aqui você pode ver o histórico e o status dos seus pedidos.</CardDescription>
                </CardHeader>
            </Card>

            {userOrders.length > 0 ? (
                userOrders.map(order => (
                    <Card key={order.id}>
                        <CardHeader>
                            <CardTitle className="flex justify-between items-center">
                                <span>Pedido #{order.id.replace('PEDIDO-', '')}</span>
                                <Badge variant={getStatusVariant(order.status)} className="flex items-center">
                                    {getStatusIcon(order.status)}
                                    {order.status}
                                </Badge>
                            </CardTitle>
                            <CardDescription>
                                {format(new Date(order.date), "dd 'de' MMMM 'de' yyyy, 'às' HH:mm", { locale: ptBR })}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {order.items.map((item, index) => (
                                    <div key={index} className="flex justify-between items-start">
                                        <div>
                                            <p className="font-medium">{item.name} <span className="text-sm text-muted-foreground">x{item.quantity}</span></p>
                                            <p className="text-sm text-muted-foreground">{item.details}</p>
                                        </div>
                                        <p>R${(item.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                ))}
                            </div>
                            {order.estimatedTime && (
                                <div className="mt-4 p-3 bg-primary/10 rounded-md border border-primary/20">
                                   <div className="flex items-center gap-2">
                                        <Clock className="h-5 w-5 text-primary" />
                                        <p className="font-semibold text-primary">{order.estimatedTime}</p>
                                   </div>
                                </div>
                            )}
                        </CardContent>
                        <CardFooter className="flex justify-between items-center bg-muted/50 p-4">
                            <span className="text-sm text-muted-foreground">Método: {order.paymentMethod}</span>
                            <span className="font-bold text-lg">Total: R${order.total.toFixed(2)}</span>
                        </CardFooter>
                    </Card>
                ))
            ) : (
                <Card>
                    <CardContent className="pt-6 text-center text-muted-foreground">
                        <p>Você ainda não fez nenhum pedido.</p>
                        <Button asChild className="mt-4">
                            <Link href="/#menu">Ver Cardápio</Link>
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
