
'use client';

import { useState } from 'react';
import type { CartItem, Order } from '@/lib/types';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import Hero from '@/components/sections/hero';
import Menu from '@/components/sections/menu';
import HowItWorks from '@/components/sections/how-it-works';
import Testimonials from '@/components/sections/testimonials';
import Cart from '@/components/cart';
import { useOrders } from '@/hooks/use-orders';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';

export default function Home() {
  const { cartItems, addToCart, updateCartItemQuantity, removeFromCart } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { addOrder } = useOrders();
  const { user } = useAuth();
  const router = useRouter();


  const handleCheckout = () => {
    if (!user) {
        router.push('/login');
        return;
    }
    if (cartItems.length === 0) return;

    const newOrder: Omit<Order, 'id' | 'date'> = {
        status: 'Pendente',
        deliveryMethod: 'Entrega',
        customer: {
            name: user.displayName || 'Usuário Convidado',
            email: user.email || '',
            phone: user.phoneNumber || 'N/A',
            address: {
                street: '',
                city: '',
                zip: '',
            },
        },
        items: cartItems.map(item => {
            const details = item.size 
                ? `${item.size}${item.toppings && item.toppings.length > 0 ? ', ' + item.toppings.map(t => t.name).join(', ') : ''}`
                : '';
            return {
                id: item.id,
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                details: details
            };
        }),
        total: cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0),
        paymentMethod: 'Pendente',
        paymentStatus: 'Pendente',
    };

    const createdOrder = addOrder(newOrder);

    setIsCartOpen(false);

    router.push(`/address?orderId=${createdOrder.id}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)} onCartClick={() => setIsCartOpen(true)} />
      <main className="flex-1">
        <Hero />
        <Menu onAddToCart={addToCart} />
        <HowItWorks />
        <Testimonials />
      </main>
      <Footer />
      <Cart 
        isOpen={isCartOpen}
        onOpenChange={setIsCartOpen}
        cartItems={cartItems}
        updateCartItemQuantity={updateCartItemQuantity}
        removeFromCart={removeFromCart}
        onCheckout={handleCheckout}
      />
    </div>
  );
}
