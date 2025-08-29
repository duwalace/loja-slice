

'use client';

import { useState, useEffect, useCallback } from 'react';
import { orders as initialOrders } from '@/lib/data';
import type { Order } from '@/lib/types';

const ORDERS_STORAGE_KEY = 'slice-orders';

const getInitialOrders = (): Order[] => {
    if (typeof window === 'undefined') {
        return [];
    }
    try {
        const storedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
        if (storedOrders) {
            return JSON.parse(storedOrders);
        } else {
            localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(initialOrders));
            return initialOrders;
        }
    } catch (error) {
        console.error("Failed to access localStorage or parse orders data on init:", error);
        return [];
    }
};


export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === ORDERS_STORAGE_KEY && event.newValue) {
        try {
          setOrders(JSON.parse(event.newValue));
        } catch(error) {
           console.error("Failed to parse orders from storage event:", error);
        }
      }
    };

    setOrders(getInitialOrders());
    setLoading(false);

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const addOrder = useCallback((newOrderData: Omit<Order, 'id' | 'date'>): Order => {
    const currentOrders = getInitialOrders();
    const newOrder: Order = {
        ...newOrderData,
        id: `PEDIDO-${Date.now().toString().slice(-5)}`,
        date: new Date().toISOString(),
    };
    const updatedOrders = [newOrder, ...currentOrders];
    setOrders(updatedOrders);
    try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
        console.error("Failed to save orders to localStorage:", error);
    }
    return newOrder;
  }, []);

  const updateOrderStatus = useCallback((orderId: string, newStatus: Order['status']) => {
    const currentOrders = getInitialOrders();
    const updatedOrders = currentOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    setOrders(updatedOrders);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error("Failed to save orders to localStorage:", error);
    }
  }, []);

  const updateOrderPaymentStatus = useCallback((orderId: string, newPaymentStatus: Order['paymentStatus']) => {
    const currentOrders = getInitialOrders();
    const updatedOrders = currentOrders.map(o => o.id === orderId ? { ...o, paymentStatus: newPaymentStatus } : o);
    setOrders(updatedOrders);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error("Failed to save orders to localStorage:", error);
    }
  }, []);

  const updateOrderPaymentMethod = useCallback((orderId: string, newPaymentMethod: string) => {
    const currentOrders = getInitialOrders();
    const updatedOrders = currentOrders.map(o => o.id === orderId ? { ...o, paymentMethod: newPaymentMethod } : o);
    setOrders(updatedOrders);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error("Failed to save orders to localStorage:", error);
    }
  }, []);

  const updateOrderAddress = useCallback((orderId: string, newAddress: Order['customer']['address']) => {
    const currentOrders = getInitialOrders();
    const updatedOrders = currentOrders.map(o => o.id === orderId ? { ...o, customer: { ...o.customer, address: newAddress } } : o);
    setOrders(updatedOrders);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error("Failed to save orders to localStorage:", error);
    }
  }, []);
  
  const updateOrderDeliveryMethod = useCallback((orderId: string, newMethod: Order['deliveryMethod']) => {
    const currentOrders = getInitialOrders();
    const updatedOrders = currentOrders.map(o => o.id === orderId ? { ...o, deliveryMethod: newMethod } : o);
    setOrders(updatedOrders);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error("Failed to save orders to localStorage:", error);
    }
  }, []);

  const updateOrderEstimatedTime = useCallback((orderId: string, estimatedTime: string) => {
    const currentOrders = getInitialOrders();
    const updatedOrders = currentOrders.map(o => o.id === orderId ? { ...o, estimatedTime } : o);
    setOrders(updatedOrders);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error("Failed to save orders to localStorage:", error);
    }
  }, []);

  const deleteOrders = useCallback((orderIds: string[]) => {
    const currentOrders = getInitialOrders();
    const idsToDelete = new Set(orderIds);
    const updatedOrders = currentOrders.filter(o => !idsToDelete.has(o.id));
    setOrders(updatedOrders);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    } catch (error) {
      console.error("Failed to save orders to localStorage:", error);
    }
  }, []);


  return { orders, loading, addOrder, updateOrderStatus, updateOrderPaymentStatus, updateOrderPaymentMethod, updateOrderAddress, updateOrderDeliveryMethod, updateOrderEstimatedTime, deleteOrders };
};
