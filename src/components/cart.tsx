
'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { CartItem } from '@/lib/types';
import Image from 'next/image';
import { Plus, Minus, X, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';

type CartProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  cartItems: CartItem[];
  updateCartItemQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  onCheckout: () => void;
};

export default function Cart({
  isOpen,
  onOpenChange,
  cartItems,
  updateCartItemQuantity,
  removeFromCart,
  onCheckout
}: CartProps) {
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const { user } = useAuth();
  const router = useRouter();

  const handleCheckoutClick = () => {
    onCheckout();
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col pr-0 sm:max-w-lg bg-background">
        <SheetHeader className="px-6">
          <SheetTitle className="font-headline text-2xl">Seu Carrinho</SheetTitle>
        </SheetHeader>
        <Separator className="my-4" />
        {cartItems.length > 0 ? (
          <div className="flex-1 overflow-y-auto px-6">
            <div className="flex flex-col gap-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-4">
                  <Image src={item.image} alt={item.name} width={80} height={80} className="rounded-md" data-ai-hint="pizza" />
                  <div className="flex-1">
                    <p className="font-semibold">{item.name}</p>
                    {item.size && (
                         <p className="text-sm text-muted-foreground">{item.size} {item.toppings && item.toppings.length > 0 ? `• ${item.toppings.map(t => t.name).join(', ')}` : ''}</p>
                    )}
                    <p className="text-sm font-bold text-primary">R${item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}>
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span>{item.quantity}</span>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeFromCart(item.id)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
             <ShoppingCart className="h-24 w-24 text-muted-foreground/30" />
            <p className="text-xl font-semibold font-headline">Seu carrinho está vazio</p>
            <p className="text-muted-foreground">Parece que você ainda não adicionou nenhuma pizza.</p>
             <SheetClose asChild>
                <Button asChild><Link href="/#menu">Ver Cardápio</Link></Button>
            </SheetClose>
          </div>
        )}
        {cartItems.length > 0 && (
          <SheetFooter className="bg-muted/40 p-6">
            <div className="w-full">
              <div className="flex justify-between font-bold text-lg mb-4">
                <span>Subtotal</span>
                <span>R${subtotal.toFixed(2)}</span>
              </div>
              <Button size="lg" className="w-full" onClick={handleCheckoutClick}>
                Finalizar Compra
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
