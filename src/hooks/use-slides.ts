
'use client';

import { useState, useEffect, useCallback } from 'react';
import { slides as initialSlides } from '@/lib/data';
import type { Slide } from '@/lib/types';

const SLIDES_STORAGE_KEY = 'slice-slides';

const getInitialSlides = (): Slide[] => {
    if (typeof window === 'undefined') {
        return initialSlides;
    }
    try {
        const storedSlides = localStorage.getItem(SLIDES_STORAGE_KEY);
        if (storedSlides) {
            return JSON.parse(storedSlides);
        } else {
            localStorage.setItem(SLIDES_STORAGE_KEY, JSON.stringify(initialSlides));
            return initialSlides;
        }
    } catch (error) {
        console.error("Failed to access localStorage or parse slides data on init:", error);
        return initialSlides;
    }
};

export const useSlides = () => {
  const [slides, setSlides] = useState<Slide[]>(getInitialSlides);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === SLIDES_STORAGE_KEY && event.newValue) {
        try {
          setSlides(JSON.parse(event.newValue));
        } catch(error) {
           console.error("Failed to parse slides from storage event:", error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const updateSlides = useCallback((updatedSlides: Slide[]) => {
    setSlides(updatedSlides);
    try {
        localStorage.setItem(SLIDES_STORAGE_KEY, JSON.stringify(updatedSlides));
    } catch (error) {
        console.error("Failed to save slides to localStorage:", error);
    }
  }, []);

  return { slides, loading, updateSlides };
};
