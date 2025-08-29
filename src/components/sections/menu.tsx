
'use client';

import { useState } from 'react';
import type { Pizza, Side, Drink, Topping } from '@/lib/types';
import { usePizzas } from '@/hooks/use-pizzas';
import { useSides } from '@/hooks/use-sides';
import { useDrinks } from '@/hooks/use-drinks';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PizzaCustomizer from '@/components/pizza-customizer';
import { useToast } from "@/hooks/use-toast";
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Skeleton } from '../ui/skeleton';

type MenuProps = {
    onAddToCart: (item: Pizza | { id: number; name: string; price: number, image: string }, type: 'pizza' | 'side' | 'drink', size?: 'S' | 'M' | 'L', toppings?: Topping[], price?: number) => void;
};

type SimpleItem = Side | Drink;

export default function Menu({ onAddToCart }: MenuProps) {
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [selectedPizza, setSelectedPizza] = useState<Pizza | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const router = useRouter();
  const { pizzas, loading: pizzasLoading } = usePizzas();
  const { sides, loading: sidesLoading } = useSides();
  const { drinks, loading: drinksLoading } = useDrinks();

  const adminEmails = ['admin@slice.com'];
  const isAdmin = user && adminEmails.includes(user.email ?? '');

  const handleCustomizeClick = (pizza: Pizza) => {
    if (isAdmin) {
      router.push(`/admin/pizzas/edit/${pizza.id}`);
    } else {
      setSelectedPizza(pizza);
      setIsCustomizerOpen(true);
    }
  };
  
  const handleSimpleItemClick = (item: SimpleItem, type: 'side' | 'drink') => {
    if (isAdmin) {
      router.push(`/admin/items/edit/${item.id}?type=${type}`);
    } else {
      onAddToCart(item, type);
      toast({
          title: "Adicionado ao carrinho!",
          description: `${item.name} está agora no seu carrinho.`,
      })
    }
  };

  const handlePizzaAddToCart = (pizza: Pizza, size: 'S' | 'M' | 'L', toppings: Topping[], price: number) => {
    onAddToCart(pizza, 'pizza', size, toppings, price);
  }

  const renderSimpleItemCard = (item: SimpleItem, type: 'side' | 'drink') => {
    const hint = type === 'side' ? "food side dish" : "beverage drink";
    return (
        <Card key={`${type}-${item.id}`} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="p-0">
                <div className="relative h-[250px] w-full overflow-hidden">
                    <Image src={item.image} alt={item.name} fill style={{objectFit: 'cover'}} data-ai-hint={hint} />
                </div>
            </CardHeader>
            <CardContent className="pt-6 flex-grow">
                <CardTitle className="font-headline text-xl">{item.name}</CardTitle>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
                <p className="font-bold text-lg">R${item.price.toFixed(2)}</p>
                <Button onClick={() => handleSimpleItemClick(item, type)}>
                  {isAdmin ? 'Editar' : 'Adicionar'}
                </Button>
            </CardFooter>
        </Card>
    )
  }

  const renderSkeletonCard = (index: number) => (
    <Card key={index} className="flex flex-col overflow-hidden">
        <div className="relative h-[250px] w-full overflow-hidden">
            <Skeleton className="h-full w-full" />
        </div>
        <CardContent className="pt-6 flex-grow">
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-full" />
        </CardContent>
        <CardFooter className="flex justify-between items-center">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-10 w-1/2" />
        </CardFooter>
    </Card>
  );

  return (
    <section id="menu" className="py-16 sm:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-headline">Nosso Cardápio</h2>
          <p className="text-muted-foreground mt-2 text-lg">Feito com amor, especialmente para você.</p>
        </div>
        <Tabs defaultValue="pizzas" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto mb-8">
            <TabsTrigger value="pizzas">Pizzas</TabsTrigger>
            <TabsTrigger value="sides">Acompanhamentos</TabsTrigger>
            <TabsTrigger value="drinks">Bebidas</TabsTrigger>
          </TabsList>
          <TabsContent value="pizzas">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {pizzasLoading ? (
                Array.from({ length: 6 }).map((_, index) => (
                     <Card key={index} className="flex flex-col overflow-hidden">
                        <div className="relative h-[250px] w-full overflow-hidden">
                            <Skeleton className="h-full w-full" />
                        </div>
                        <CardContent className="pt-6 flex-grow">
                            <Skeleton className="h-6 w-3/4 mb-2" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full mt-1" />
                        </CardContent>
                        <CardFooter className="flex justify-between items-center">
                            <Skeleton className="h-6 w-1/3" />
                            <Skeleton className="h-10 w-1/2" />
                        </CardFooter>
                    </Card>
                ))
              ) : (
                pizzas.map(pizza => (
                    <Card key={pizza.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="p-0">
                        <div className="relative h-[250px] w-full overflow-hidden">
                            <Image src={pizza.image} alt={pizza.name} fill style={{objectFit: 'cover'}} data-ai-hint="pizza" />
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6 flex-grow">
                        <CardTitle className="font-headline text-2xl">{pizza.name}</CardTitle>
                        <CardDescription className="mt-2">{pizza.description}</CardDescription>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                        <p className="font-bold text-lg">a partir de R${pizza.prices.S.toFixed(2)}</p>
                        <Button onClick={() => handleCustomizeClick(pizza)}>
                          {isAdmin ? 'Editar' : 'Personalizar'}
                        </Button>
                    </CardFooter>
                    </Card>
                ))
              )}
            </div>
          </TabsContent>
          <TabsContent value="sides">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {sidesLoading ? Array.from({length: 4}).map((_, i) => renderSkeletonCard(i)) : sides.map(side => renderSimpleItemCard(side, "side"))}
            </div>
          </TabsContent>
          <TabsContent value="drinks">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {drinksLoading ? Array.from({length: 4}).map((_, i) => renderSkeletonCard(i)) : drinks.map(drink => renderSimpleItemCard(drink, "drink"))}
            </div>
          </TabsContent>
        </Tabs>
        <PizzaCustomizer 
            pizza={selectedPizza} 
            isOpen={isCustomizerOpen} 
            onOpenChange={setIsCustomizerOpen}
            onAddToCart={handlePizzaAddToCart}
        />
      </div>
    </section>
  );
}
