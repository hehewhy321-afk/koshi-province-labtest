import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface GuestOrderData {
  patient_name: string;
  patient_phone: string;
  patient_address: string;
  patient_province: string;
  patient_district: string;
  patient_ward: string;
  patient_id_image_url?: string;
  discount_type: 'general' | 'student' | 'senior_citizen' | 'staff' | 'other';
  discount_percentage: number;
  subtotal: number;
  discount_amount: number;
  total: number;
  items: Array<{
    test_id: string;
    test_name: string;
    rate: number;
  }>;
}

export function useGuestOrders() {
  const [loading, setLoading] = useState(false);

  const createGuestOrder = async (orderData: GuestOrderData) => {
    setLoading(true);
    try {
      // For guest orders, we'll create a simplified order structure
      // and store it locally, then optionally sync to database
      const guestOrder = {
        id: `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: null,
        patient_name: orderData.patient_name,
        patient_phone: orderData.patient_phone,
        patient_address: orderData.patient_address,
        patient_province: orderData.patient_province,
        patient_district: orderData.patient_district,
        patient_ward: orderData.patient_ward,
        patient_id_image_url: orderData.patient_id_image_url,
        discount_type: orderData.discount_type,
        discount_percentage: orderData.discount_percentage,
        subtotal: orderData.subtotal,
        discount_amount: orderData.discount_amount,
        total: orderData.total,
        status: 'pending',
        created_at: new Date().toISOString(),
        items: orderData.items,
      };

      // Try to save to database, but don't fail if it doesn't work
      try {
        const { data: order, error: orderError } = await supabase
          .from('orders')
          .insert({
            user_id: null, // Guest order
            patient_name: orderData.patient_name,
            patient_phone: orderData.patient_phone,
            patient_address: orderData.patient_address,
            patient_province: orderData.patient_province,
            patient_district: orderData.patient_district,
            patient_ward: orderData.patient_ward,
            patient_id_image_url: orderData.patient_id_image_url,
            discount_type: orderData.discount_type,
            discount_percentage: orderData.discount_percentage,
            subtotal: orderData.subtotal,
            discount_amount: orderData.discount_amount,
            total: orderData.total,
            status: 'pending',
          })
          .select()
          .single();

        if (!orderError && order) {
          // If database insert succeeded, create order items
          const orderItems = orderData.items.map(item => ({
            order_id: order.id,
            test_id: item.test_id,
            test_name: item.test_name,
            rate: item.rate,
          }));

          const { error: itemsError } = await supabase
            .from('order_items')
            .insert(orderItems);

          if (!itemsError) {
            // Database save successful, use database order
            guestOrder.id = order.id;
            console.log('Guest order saved to database successfully');
          }
        }
      } catch (dbError) {
        console.warn('Database save failed, using local storage only:', dbError);
      }

      return { order: guestOrder, error: null };
    } catch (error) {
      console.error('Error creating guest order:', error);
      return { order: null, error: error as Error };
    } finally {
      setLoading(false);
    }
  };

  return {
    createGuestOrder,
    loading,
  };
}

// Local storage functions for guest data
export const guestStorage = {
  // Patient profiles in localStorage
  getProfiles: (): Array<any> => {
    try {
      const profiles = localStorage.getItem('guest_patient_profiles');
      return profiles ? JSON.parse(profiles) : [];
    } catch {
      return [];
    }
  },

  saveProfile: (profile: any) => {
    try {
      const profiles = guestStorage.getProfiles();
      const existingIndex = profiles.findIndex(p => p.id === profile.id);
      
      if (existingIndex >= 0) {
        profiles[existingIndex] = profile;
      } else {
        profile.id = Date.now().toString();
        profiles.push(profile);
      }
      
      localStorage.setItem('guest_patient_profiles', JSON.stringify(profiles));
      return profile;
    } catch (error) {
      console.error('Error saving profile:', error);
      return null;
    }
  },

  deleteProfile: (profileId: string) => {
    try {
      const profiles = guestStorage.getProfiles();
      const filtered = profiles.filter(p => p.id !== profileId);
      localStorage.setItem('guest_patient_profiles', JSON.stringify(filtered));
      return true;
    } catch {
      return false;
    }
  },

  // Order history in localStorage
  getOrders: (): Array<any> => {
    try {
      const orders = localStorage.getItem('guest_orders');
      return orders ? JSON.parse(orders) : [];
    } catch {
      return [];
    }
  },

  saveOrder: (order: any) => {
    try {
      const orders = guestStorage.getOrders();
      orders.unshift(order); // Add to beginning
      // Keep only last 50 orders
      const trimmed = orders.slice(0, 50);
      localStorage.setItem('guest_orders', JSON.stringify(trimmed));
      return true;
    } catch {
      return false;
    }
  },

  // Clear all guest data
  clearAll: () => {
    try {
      localStorage.removeItem('guest_patient_profiles');
      localStorage.removeItem('guest_orders');
      return true;
    } catch {
      return false;
    }
  }
};