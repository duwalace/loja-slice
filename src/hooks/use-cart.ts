
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { CartItem, Pizza, Topping } from '@/lib/types';

const CART_STORAGE_KEY = 'slice-cart';

const getInitialCart = (): CartItem[] => {
    if (typeof window === 'undefined') {
        return [];
    }
    try {
        const storedCart = localStorage.getItem(CART_STORAGE_KEY);
        return storedCart ? JSON.parse(storedCart) : [];
    } catch (error) {
        console.error("Failed to access localStorage or parse cart data on init:", error);
        return [];
    }
};

export const useCart = () => {
    const [cartItems, setCartItems] = useState<CartItem[]>(getInitialCart);

    useEffect(() => {
        const storedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (storedCart) {
            try {
                setCartItems(JSON.parse(storedCart));
            } catch (e) {
                console.error("Error parsing cart from local storage", e);
            }
        }
    }, []);
    
    useEffect(() => {
        const handleStorageChange = (event: StorageEvent) => {
            if (event.key === CART_STORAGE_KEY && event.newValue) {
                try {
                    setCartItems(JSON.parse(event.newValue));
                } catch(error) {
                    console.error("Failed to parse cart from storage event:", error);
                }
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const saveCart = (items: CartItem[]) => {
        setCartItems(items);
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        } catch (error) {
            console.error("Failed to save cart to localStorage:", error);
        }
    };

    const addToCart = useCallback((item: Pizza | { id: number; name: string; price: number, image: string }, type: 'pizza' | 'side' | 'drink', size?: 'S' | 'M' | 'L', toppings?: Topping[], price?: number) => {
        const isPizza = type === 'pizza' && 'prices' in item && size && price !== undefined;
        const cartId = isPizza ? `${item.id}-${size}-${(toppings ?? []).map(t => t.id).sort().join('-')}` : `item-${item.id}`;

        const currentItems = getInitialCart(); // Get the most recent state from localStorage
        const existingItem = currentItems.find(i => i.id === cartId);

        let newItems: CartItem[];
        if (existingItem) {
            newItems = currentItems.map(i =>
                i.id === cartId ? { ...i, quantity: i.quantity + 1 } : i
            );
        } else {
            let newItem: CartItem;
            if (isPizza) {
                 const pizzaItem = item as Pizza;
                 newItem = {
                    id: cartId,
                    name: pizzaItem.name,
                    size: size!,
                    toppings: toppings!,
                    price: price!,
                    quantity: 1,
                    image: pizzaItem.image,
                    type: 'pizza',
                 };
            } else {
                 const otherItem = item as { id: number; name: string; price: number, image: string };
                 newItem = {
                    id: cartId,
                    name: otherItem.name,
                    price: otherItem.price,
                    quantity: 1,
                    image: otherItem.image,
                    type: type
                 };
            }
            newItems = [...currentItems, newItem];
        }
        saveCart(newItems);
    }, []);

    const updateCartItemQuantity = useCallback((itemId: string, quantity: number) => {
        const newItems = cartItems
            .map(item => (item.id === itemId ? { ...item, quantity } : item))
            .filter(item => item.quantity > 0);
        saveCart(newItems);
    }, [cartItems]);

    const removeFromCart = useCallback((itemId: string) => {
        const newItems = cartItems.filter(item => item.id !== itemId);
        saveCart(newItems);
    }, [cartItems]);

    const clearCart = useCallback(() => {
        saveCart([]);
    }, []);

    return {
        cartItems,
        addToCart,
        updateCartItemQuantity,
        removeFromCart,
        clearCart,
    };
};
