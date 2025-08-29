
'use client';

import { useState, useEffect, useCallback } from 'react';
import { pizzas as initialPizzas } from '@/lib/data';
import type { Pizza } from '@/lib/types';

const PIZZAS_STORAGE_KEY = 'slice-pizzas';

const getInitialPizzas = (): Pizza[] => {
    if (typeof window === 'undefined') {
        return initialPizzas;
    }
    try {
        const storedPizzas = localStorage.getItem(PIZZAS_STORAGE_KEY);
        if (storedPizzas) {
            return JSON.parse(storedPizzas);
        } else {
            localStorage.setItem(PIZZAS_STORAGE_KEY, JSON.stringify(initialPizzas));
            return initialPizzas;
        }
    } catch (error) {
        console.error("Failed to access localStorage or parse pizzas data on init:", error);
        return initialPizzas;
    }
};

export const usePizzas = () => {
  const [pizzas, setPizzas] = useState<Pizza[]>(getInitialPizzas);
  const [loading, setLoading] = useState(false); // No longer need separate loading state for init

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === PIZZAS_STORAGE_KEY && event.newValue) {
        try {
          setPizzas(JSON.parse(event.newValue));
        } catch(error) {
           console.error("Failed to parse pizzas from storage event:", error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const addPizza = useCallback((newPizza: Pizza) => {
    const updatedPizzas = [...pizzas, newPizza];
    setPizzas(updatedPizzas);
    try {
        localStorage.setItem(PIZZAS_STORAGE_KEY, JSON.stringify(updatedPizzas));
    } catch (error) {
        console.error("Failed to save pizzas to localStorage:", error);
    }
  }, [pizzas]);

  const updatePizza = useCallback((updatedPizza: Pizza) => {
    const updatedPizzas = pizzas.map(p => p.id === updatedPizza.id ? updatedPizza : p);
    setPizzas(updatedPizzas);
    try {
        localStorage.setItem(PIZZAS_STORAGE_KEY, JSON.stringify(updatedPizzas));
    } catch (error) {
        console.error("Failed to save pizzas to localStorage:", error);
    }
  }, [pizzas]);

  const updateMultiplePizzas = useCallback((pizzasToUpdate: Pizza[]) => {
    const pizzaUpdateMap = new Map(pizzasToUpdate.map(p => [p.id, p]));
    const updatedPizzas = pizzas.map(p => pizzaUpdateMap.get(p.id) || p);
    setPizzas(updatedPizzas);
    try {
        localStorage.setItem(PIZZAS_STORAGE_KEY, JSON.stringify(updatedPizzas));
    } catch (error) {
        console.error("Failed to save pizzas to localStorage:", error);
    }
  }, [pizzas]);

  const deletePizza = useCallback((pizzaId: number) => {
    const updatedPizzas = pizzas.filter(p => p.id !== pizzaId);
    setPizzas(updatedPizzas);
    try {
        localStorage.setItem(PIZZAS_STORAGE_KEY, JSON.stringify(updatedPizzas));
    } catch (error) {
        console.error("Failed to save pizzas to localStorage:", error);
    }
    return true;
  }, [pizzas]);


  return { pizzas, addPizza, updatePizza, deletePizza, updateMultiplePizzas, loading };
};
