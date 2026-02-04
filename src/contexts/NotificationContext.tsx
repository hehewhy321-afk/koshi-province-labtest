import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { useAllOrders } from '@/hooks/useOrders';
import { useToast } from '@/hooks/use-toast';

interface Notification {
  id: string;
  type: 'order' | 'user' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  const { data: orders = [] } = useAllOrders();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [lastOrderCount, setLastOrderCount] = useState(0);

  // Monitor for new orders (admin only)
  useEffect(() => {
    if (!isAdmin || orders.length === 0) return;

    if (lastOrderCount > 0 && orders.length > lastOrderCount) {
      const newOrdersCount = orders.length - lastOrderCount;
      const latestOrder = orders[0]; // Assuming orders are sorted by created_at desc
      
      const notification: Notification = {
        id: `order-${latestOrder.id}`,
        type: 'order',
        title: 'New Order Received',
        message: `${newOrdersCount} new order${newOrdersCount > 1 ? 's' : ''} from ${latestOrder.patient_name}`,
        timestamp: new Date(),
        read: false,
      };

      setNotifications(prev => [notification, ...prev.slice(0, 49)]); // Keep last 50 notifications
      
      // Show toast notification
      toast({
        title: 'New Order Received',
        description: `Order from ${latestOrder.patient_name} - Rs. ${latestOrder.total.toLocaleString()}`,
      });
    }

    setLastOrderCount(orders.length);
  }, [orders, lastOrderCount, isAdmin, toast]);

  // Add system notifications
  useEffect(() => {
    if (!isAdmin) return;

    const systemNotification: Notification = {
      id: 'system-welcome',
      type: 'system',
      title: 'System Ready',
      message: 'Real-time notifications are now active',
      timestamp: new Date(),
      read: false,
    };

    setNotifications(prev => [systemNotification, ...prev]);
  }, [isAdmin]);

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}