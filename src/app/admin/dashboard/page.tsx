
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, Package, ShoppingCart, ArrowUp, PlusCircle, ListOrdered, Wheat } from 'lucide-react';
import { useOrders } from '@/hooks/use-orders';
import { format, subDays, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';


const PizzaSliceIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C9.24 2 7 4.24 7 7c0 1.48.61 2.82 1.59 3.75L12 22l3.41-11.25C16.39 9.82 17 8.48 17 7c0-2.76-2.24-5-5-5zM9 8c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm3 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm0-4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
    </svg>
);


export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { orders, loading: ordersLoading } = useOrders();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);
  
  const dashboardData = useMemo(() => {
    const today = new Date();
    const ordersToday = orders.filter(order => isToday(new Date(order.date)));
    const revenueToday = ordersToday.reduce((sum, order) => sum + order.total, 0);
    const pendingOrders = orders.filter(order => order.status === 'Pendente').length;
    const avgOrderValue = ordersToday.length > 0 ? revenueToday / ordersToday.length : 0;
    const recentOrders = [...orders].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

    const salesLast7Days = Array.from({ length: 7 }).map((_, i) => {
        const day = subDays(today, i);
        const salesOnDay = orders
            .filter(order => format(new Date(order.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'))
            .reduce((sum, order) => sum + order.total, 0);
        return {
            name: format(day, 'eee', { locale: ptBR }),
            Vendas: salesOnDay
        };
    }).reverse();

    return {
        revenueToday,
        ordersTodayCount: ordersToday.length,
        pendingOrders,
        avgOrderValue,
        recentOrders,
        salesData: salesLast7Days,
    };
  }, [orders]);


  if (authLoading || ordersLoading || !user) {
    return null; // or a loading spinner
  }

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


  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
       <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-lg font-semibold md:text-base text-primary">
              <PizzaSliceIcon className="h-8 w-8" />
              <span className="font-headline text-2xl">Slice</span>
            </Link>
            <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button asChild size="sm" className="gap-1">
              <Link href="/admin/products/new">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline sm:whitespace-nowrap">Novo Produto</span>
                <span className="sm:hidden">Novo Produto</span>
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="gap-1">
              <Link href="/admin/toppings">
                <Wheat className="h-3.5 w-3.5" />
                <span className="hidden sm:inline sm:whitespace-nowrap">Ingredientes</span>
                 <span className="sm:hidden">Ingredientes</span>
              </Link>
            </Button>
             <Button asChild size="sm" variant="outline" className="gap-1">
              <Link href="/admin/orders">
                <ListOrdered className="h-3.5 w-3.5" />
                <span className="hidden sm:inline sm:whitespace-nowrap">Todos os Pedidos</span>
                 <span className="sm:hidden">Pedidos</span>
              </Link>
            </Button>
          </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Receita de Hoje</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {dashboardData.revenueToday.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">+20.1% em relação ao mês passado</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pedidos de Hoje</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{dashboardData.ordersTodayCount}</div>
              <p className="text-xs text-muted-foreground">+12% em relação a ontem</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pedidos Pendentes</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.pendingOrders}</div>
              <p className="text-xs text-muted-foreground">Novos pedidos aguardando</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Médio do Pedido</CardTitle>
              <ArrowUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {dashboardData.avgOrderValue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Média de hoje</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline">Vendas da Semana</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
               <ResponsiveContainer width="100%" height={350}>
                <BarChart data={dashboardData.salesData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `R$${value.toFixed(0)}`} />
                  <Tooltip
                    contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "var(--radius)",
                    }}
                    formatter={(value: number) => [`R$ ${value.toFixed(2)}`, "Vendas"]}
                   />
                  <Legend iconType="circle" />
                  <Bar dataKey="Vendas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Últimos Pedidos</CardTitle>
              <CardDescription>Estes são os 5 pedidos mais recentes.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboardData.recentOrders.map(order => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div className="font-medium">{order.customer.name}</div>
                        <div className="hidden text-sm text-muted-foreground md:inline">{order.id}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">R$ {order.total.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
