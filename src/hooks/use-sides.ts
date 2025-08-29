
'use client';

import { useState, useEffect, useCallback } from 'react';
import { sides as initialSides } from '@/lib/data';
import type { Side } from '@/lib/types';

const SIDES_STORAGE_KEY = 'slice-sides';

const getInitialSides = (): Side[] => {
    if (typeof window === 'undefined') {
        return initialSides;
    }
    try {
        const storedSides = localStorage.getItem(SIDES_STORAGE_KEY);
        if (storedSides) {
            return JSON.parse(storedSides);
        } else {
            localStorage.setItem(SIDES_STORAGE_KEY, JSON.stringify(initialSides));
            return initialSides;
        }
    } catch (error) {
        console.error("Failed to access localStorage or parse sides data on init:", error);
        return initialSides;
    }
};

export const useSides = () => {
  const [sides, setSides] = useState<Side[]>(getInitialSides);
  const [loading, setLoading] = useState(false); // No longer need separate loading state for init

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === SIDES_STORAGE_KEY && event.newValue) {
        try {
          setSides(JSON.parse(event.newValue));
        } catch(error) {
           console.error("Failed to parse sides from storage event:", error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const updateSide = useCallback((updatedSide: Side) => {
    const updatedSides = sides.map(s => s.id === updatedSide.id ? updatedSide : s);
    setSides(updatedSides);
    try {
        localStorage.setItem(SIDES_STORAGE_KEY, JSON.stringify(updatedSides));
    } catch (error) {
        console.error("Failed to save sides to localStorage:", error);
    }
  }, [sides]);
  
  const addSide = useCallback((newSide: Side) => {
    const updatedSides = [...sides, newSide];
    setSides(updatedSides);
    try {
      localStorage.setItem(SIDES_STORAGE_KEY, JSON.stringify(updatedSides));
    } catch (error) {
      console.error("Failed to save sides to localStorage:", error);
    }
  }, [sides]);

  const deleteSide = useCallback((sideId: number) => {
    const updatedSides = sides.filter(s => s.id !== sideId);
    setSides(updatedSides);
    try {
        localStorage.setItem(SIDES_STORAGE_KEY, JSON.stringify(updatedSides));
    } catch (error) {
        console.error("Failed to save sides to localStorage:", error);
    }
  }, [sides]);

  return { sides, loading, addSide, updateSide, deleteSide };
};
