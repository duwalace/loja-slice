
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSides } from './use-sides';
import { useDrinks } from './use-drinks';
import type { Side, Drink, ItemType } from '@/lib/types';

type EditableItem = Side | Drink;
type FoundItem = { data: EditableItem, type: ItemType };

export const useMoveItem = (itemId: number, initialType: ItemType | null) => {
    const { sides, loading: sidesLoading, updateSide, deleteSide, addSide } = useSides();
    const { drinks, loading: drinksLoading, updateDrink, deleteDrink, addDrink } = useDrinks();

    const [item, setItem] = useState<FoundItem | null>(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        if (sidesLoading || drinksLoading || !initialType) return;
        
        let found: EditableItem | undefined;
        if(initialType === 'side') {
            found = sides.find(i => i.id === itemId);
        } else {
            found = drinks.find(i => i.id === itemId);
        }

        if (found) {
            setItem({ data: found, type: initialType });
        } else {
            setItem(null);
        }
        setLoading(false);
    }, [itemId, initialType, sides, drinks, sidesLoading, drinksLoading]);

    const updateItem = useCallback((updatedData: EditableItem) => {
        if (!item) return;
        if(item.type === 'side') {
            updateSide(updatedData as Side);
        } else {
            updateDrink(updatedData as Drink);
        }
        setItem(prev => prev ? { ...prev, data: updatedData } : null);
    }, [item, updateSide, updateDrink]);

    const deleteItem = useCallback(() => {
        if (!item) return;
        if(item.type === 'side') {
            deleteSide(item.data.id);
        } else {
            deleteDrink(item.data.id);
        }
    }, [item, deleteSide, deleteDrink]);

    const moveItem = useCallback((newType: ItemType) => {
        if (!item || item.type === newType) return;

        // Delete from the old list
        if (item.type === 'side') {
            deleteSide(item.data.id);
        } else {
            deleteDrink(item.data.id);
        }

        // Add to the new list
        if (newType === 'side') {
            addSide(item.data as Side);
        } else {
            addDrink(item.data as Drink);
        }
    }, [item, deleteSide, deleteDrink, addSide, addDrink]);


    return { item, loading, updateItem, deleteItem, moveItem };
}
