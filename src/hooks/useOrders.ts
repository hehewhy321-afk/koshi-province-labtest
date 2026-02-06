import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Order {
  id: string;
  user_id: string | null;
  patient_name: string;
  patient_phone: string | null;
  patient_email: string | null;
  patient_address: string | null;
  patient_province: string | null;
  patient_district: string | null;
  patient_ward: string | null;
  patient_id_image_url: string | null;
  discount_type: 'general' | 'student' | 'senior_citizen' | 'staff' | 'other';
  discount_percentage: number;
  subtotal: number;
  discount_amount: number;
  total: number;
  status: string;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  test_id: string | null;
  test_name: string;
  rate: number;
  created_at: string;
}

export interface CreateOrderInput {
  patient_name: string;
  patient_phone?: string;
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
  items: { test_id: string; test_name: string; rate: number }[];
}

export function useUserOrders() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['orders', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Order[];
    },
    enabled: !!user,
  });
}

export function useAllOrders() {
  return useQuery({
    queryKey: ['all-orders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Order[];
    },
  });
}

export function useOrderItems(orderId: string) {
  return useQuery({
    queryKey: ['order-items', orderId],
    queryFn: async () => {
      const { data, error } = await supabase.from('order_items').select('*').eq('order_id', orderId);

      if (error) throw error;
      return data as OrderItem[];
    },
    enabled: !!orderId,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: CreateOrderInput) => {
      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user?.id || null,
          patient_name: input.patient_name,
          patient_phone: input.patient_phone,
          patient_address: input.patient_address,
          patient_province: input.patient_province,
          patient_district: input.patient_district,
          patient_ward: input.patient_ward,
          patient_id_image_url: input.patient_id_image_url,
          discount_type: input.discount_type,
          discount_percentage: input.discount_percentage,
          subtotal: input.subtotal,
          discount_amount: input.discount_amount,
          total: input.total,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order items
      const orderItems = input.items.map((item) => ({
        order_id: order.id,
        test_id: item.test_id,
        test_name: item.test_name,
        rate: item.rate,
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);

      if (itemsError) throw itemsError;

      return order;
    },
    onMutate: async (newOrder) => {
      await queryClient.cancelQueries({ queryKey: ['orders'] });
      await queryClient.cancelQueries({ queryKey: ['all-orders'] });
      const previousOrders = queryClient.getQueryData(['orders', user?.id]);
      const previousAllOrders = queryClient.getQueryData(['all-orders']);

      const optimisticOrder = {
        ...newOrder,
        id: Math.random().toString(),
        user_id: user?.id || null,
        status: 'pending',
        created_at: new Date().toISOString(),
      };

      queryClient.setQueryData(['orders', user?.id], (old: any) => [optimisticOrder, ...(old || [])]);
      queryClient.setQueryData(['all-orders'], (old: any) => [optimisticOrder, ...(old || [])]);

      return { previousOrders, previousAllOrders };
    },
    onError: (err, newOrder, context: any) => {
      if (context?.previousOrders) queryClient.setQueryData(['orders', user?.id], context.previousOrders);
      if (context?.previousAllOrders) queryClient.setQueryData(['all-orders'], context.previousAllOrders);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['all-orders'] });
    },
  });
}
