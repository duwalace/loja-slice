
'use client';

import { useState, useEffect, useCallback } from 'react';
import { drinks as initialDrinks } from '@/lib/data';
import type { Drink } from '@/lib/types';

const DRINKS_STORAGE_KEY = 'slice-drinks';


const getInitialDrinks = (): Drink[] => {
    if (typeof window === 'undefined') {
        return initialDrinks;
    }
    try {
        const storedDrinks = localStorage.getItem(DRINKS_STORAGE_KEY);
        if (storedDrinks) {
            return JSON.parse(storedDrinks);
        } else {
            localStorage.setItem(DRINKS_STORAGE_KEY, JSON.stringify(initialDrinks));
            return initialDrinks;
        }
    } catch (error) {
        console.error("Failed to access localStorage or parse drinks data on init:", error);
        return initialDrinks;
    }
};

export const useDrinks = () => {
  const [drinks, setDrinks] = useState<Drink[]>(getInitialDrinks);
  const [loading, setLoading] = useState(false); // No longer need separate loading state for init

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === DRINKS_STORAGE_KEY && event.newValue) {
        try {
          setDrinks(JSON.parse(event.newValue));
        } catch(error) {
           console.error("Failed to parse drinks from storage event:", error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const updateDrink = useCallback((updatedDrink: Drink) => {
    const updatedDrinks = drinks.map(d => d.id === updatedDrink.id ? updatedDrink : d);
    setDrinks(updatedDrinks);
    try {
        localStorage.setItem(DRINKS_STORAGE_KEY, JSON.stringify(updatedDrinks));
    } catch (error) {
        console.error("Failed to save drinks to localStorage:", error);
    }
  }, [drinks]);

   const addDrink = useCallback((newDrink: Drink) => {
    const updatedDrinks = [...drinks, newDrink];
    setDrinks(updatedDrinks);
    try {
      localStorage.setItem(DRINKS_STORAGE_KEY, JSON.stringify(updatedDrinks));
    } catch (error) {
      console.error("Failed to save drinks to localStorage:", error);
    }
  }, [drinks]);

  const deleteDrink = useCallback((drinkId: number) => {
    const updatedDrinks = drinks.filter(d => d.id !== drinkId);
    setDrinks(updatedDrinks);
    try {
        localStorage.setItem(DRINKS_STORAGE_KEY, JSON.stringify(updatedDrinks));
    } catch (error) {
        console.error("Failed to save drinks to localStorage:", error);
    }
  }, [drinks]);

  return { drinks, loading, addDrink, updateDrink, deleteDrink };
};
