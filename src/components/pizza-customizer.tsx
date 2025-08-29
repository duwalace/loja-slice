
'use client';

import { useState, useEffect } from 'react';
import type { Pizza, Topping } from '@/lib/types';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from './ui/scroll-area';
import { useToppings } from '@/hooks/use-toppings';
import { Skeleton } from './ui/skeleton';

type PizzaCustomizerProps = {
  pizza: Pizza | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddToCart: (pizza: Pizza, size: 'S' | 'M' | 'L', toppings: Topping[], price: number) => void;
};

export default function PizzaCustomizer({ pizza, isOpen, onOpenChange, onAddToCart }: PizzaCustomizerProps) {
  const [size, setSize] = useState<'S' | 'M' | 'L'>('M');
  const [selectedToppings, setSelectedToppings] = useState<Topping[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const { toast } = useToast();
  const { toppings, loading: toppingsLoading } = useToppings();

  useEffect(() => {
    if (pizza) {
      const basePrice = pizza.prices[size];
      const toppingsCost = selectedToppings.reduce((sum, topping) => sum + topping.price, 0);
      setTotalPrice(basePrice + toppingsCost);
    }
  }, [pizza, size, selectedToppings]);
  
  useEffect(() => {
    if (pizza && !toppingsLoading) {
      const defaultToppings = toppings.filter(t => pizza.defaultToppings.includes(t.name));
      setSelectedToppings(defaultToppings);
      setSize('M');
    }
  }, [pizza, toppings, toppingsLoading]);

  if (!pizza) return null;

  const handleToppingChange = (topping: Topping) => {
    setSelectedToppings(prev =>
      prev.some(t => t.id === topping.id) ? prev.filter(t => t.id !== topping.id) : [...prev, topping]
    );
  };
  
  const handleAddToCart = () => {
    if (!pizza) return;
    onAddToCart(pizza, size, selectedToppings, totalPrice);
    toast({
      title: "Adicionado ao carrinho!",
      description: `${pizza.name} (${size}) está agora no seu carrinho.`,
    })
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl bg-background">
        <DialogHeader>
          <DialogTitle className="text-3xl font-headline">{pizza.name}</DialogTitle>
          <DialogDescription>{pizza.description}</DialogDescription>
        </DialogHeader>
        <div className="grid md:grid-cols-2 gap-8 py-4">
          <div className="flex flex-col items-center">
            <Image src={pizza.image} alt={pizza.name} width={300} height={300} className="rounded-full shadow-lg" data-ai-hint="pizza" />
            <div className="mt-8 w-full">
              <h3 className="text-lg font-semibold mb-2">Tamanho</h3>
              <RadioGroup defaultValue="M" value={size} onValueChange={(value) => setSize(value as 'S' | 'M' | 'L')} className="flex gap-4">
                <Label htmlFor="size-s" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary w-full cursor-pointer">
                  <RadioGroupItem value="S" id="size-s" className="sr-only" />
                  P <span className="font-normal text-muted-foreground text-sm">R${pizza.prices.S.toFixed(2)}</span>
                </Label>
                 <Label htmlFor="size-m" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary w-full cursor-pointer">
                  <RadioGroupItem value="M" id="size-m" className="sr-only" />
                  M <span className="font-normal text-muted-foreground text-sm">R${pizza.prices.M.toFixed(2)}</span>
                </Label>
                 <Label htmlFor="size-l" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary w-full cursor-pointer">
                  <RadioGroupItem value="L" id="size-l" className="sr-only" />
                  G <span className="font-normal text-muted-foreground text-sm">R${pizza.prices.L.toFixed(2)}</span>
                </Label>
              </RadioGroup>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Ingredientes Adicionais</h3>
            <ScrollArea className="h-64">
                <div className="grid grid-cols-2 gap-4 pr-4">
                {toppingsLoading ? (
                    Array.from({length: 10}).map((_, i) => (
                        <div key={i} className="flex items-center space-x-2">
                           <Skeleton className="h-4 w-4" />
                           <Skeleton className="h-4 w-24" />
                        </div>
                    ))
                ) : (
                    toppings.map(topping => (
                        <div key={topping.id} className="flex items-center space-x-2">
                            <Checkbox 
                                id={String(topping.id)} 
                                checked={selectedToppings.some(t => t.id === topping.id)} 
                                onCheckedChange={() => handleToppingChange(topping)} 
                            />
                            <label htmlFor={String(topping.id)} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                {topping.name} (+R${topping.price.toFixed(2)})
                            </label>
                        </div>
                    ))
                )}
                </div>
            </ScrollArea>
          </div>
        </div>
        <Separator />
        <DialogFooter className="!justify-between items-center mt-4">
            <p className="text-2xl font-bold font-headline">Total: R${totalPrice.toFixed(2)}</p>
            <Button size="lg" onClick={handleAddToCart}>Adicionar ao Carrinho</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
