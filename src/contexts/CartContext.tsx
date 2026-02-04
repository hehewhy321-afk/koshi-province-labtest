import React, { createContext, useContext, useState, useEffect } from 'react';

export interface LabTest {
  id: string;
  category: string;
  test_name: string;
  sample_type: string | null;
  collection: string | null;
  reporting_time: string | null;
  rate: number;
  is_active: boolean;
}

interface CartItem extends LabTest {
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (test: LabTest) => void;
  removeItem: (testId: string) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotal: (discountPercentage: number) => number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('labTestCart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('labTestCart', JSON.stringify(items));
  }, [items]);

  const addItem = (test: LabTest) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.id === test.id);
      if (existing) {
        return prev;
      }
      return [...prev, { ...test, quantity: 1 }];
    });
  };

  const removeItem = (testId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== testId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const getSubtotal = () => {
    return items.reduce((sum, item) => sum + item.rate, 0);
  };

  const getTotal = (discountPercentage: number) => {
    const subtotal = getSubtotal();
    return Math.round(subtotal * (1 - discountPercentage / 100));
  };

  const itemCount = items.length;

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        clearCart,
        getSubtotal,
        getTotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
