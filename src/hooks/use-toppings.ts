
'use client';

import { useState, useEffect, useCallback } from 'react';
import { toppings as initialToppings } from '@/lib/data';
import type { Topping } from '@/lib/types';

const TOPPINGS_STORAGE_KEY = 'slice-toppings';

const getInitialToppings = (): Topping[] => {
    if (typeof window === 'undefined') {
        return initialToppings;
    }
    try {
        const storedToppings = localStorage.getItem(TOPPINGS_STORAGE_KEY);
        if (storedToppings) {
            return JSON.parse(storedToppings);
        } else {
            localStorage.setItem(TOPPINGS_STORAGE_KEY, JSON.stringify(initialToppings));
            return initialToppings;
        }
    } catch (error) {
        console.error("Failed to access localStorage or parse toppings data on init:", error);
        return initialToppings;
    }
};

export const useToppings = () => {
  const [toppings, setToppings] = useState<Topping[]>(getInitialToppings);
  const [loading, setLoading] = useState(false); // No longer need separate loading state for init

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === TOPPINGS_STORAGE_KEY && event.newValue) {
        try {
          setToppings(JSON.parse(event.newValue));
        } catch(error) {
           console.error("Failed to parse toppings from storage event:", error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };

  }, []);

  const updateTopping = useCallback((updatedTopping: Topping) => {
    const updatedToppings = toppings.map(t => t.id === updatedTopping.id ? updatedTopping : t);
    setToppings(updatedToppings);
    try {
        localStorage.setItem(TOPPINGS_STORAGE_KEY, JSON.stringify(updatedToppings));
    } catch (error) {
        console.error("Failed to save toppings to localStorage:", error);
    }
  }, [toppings]);

   const addTopping = useCallback((newTopping: Topping) => {
    const updatedToppings = [...toppings, newTopping];
    setToppings(updatedToppings);
    try {
      localStorage.setItem(TOPPINGS_STORAGE_KEY, JSON.stringify(updatedToppings));
    } catch (error) {
      console.error("Failed to save toppings to localStorage:", error);
    }
  }, [toppings]);

  const deleteTopping = useCallback((toppingId: number) => {
    const updatedToppings = toppings.filter(t => t.id !== toppingId);
    setToppings(updatedToppings);
    try {
        localStorage.setItem(TOPPINGS_STORAGE_KEY, JSON.stringify(updatedToppings));
    } catch (error) {
        console.error("Failed to save toppings to localStorage:", error);
    }
  }, [toppings]);

  return { toppings, loading, addTopping, updateTopping, deleteTopping };
};
