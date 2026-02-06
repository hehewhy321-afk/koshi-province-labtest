import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useRealtimeSync() {
    const queryClient = useQueryClient();

    useEffect(() => {
        // Subscribe to lab_tests changes
        const labTestsChannel = supabase
            .channel('lab_tests_changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'lab_tests' },
                () => {
                    queryClient.invalidateQueries({ queryKey: ['lab-tests'] });
                    queryClient.invalidateQueries({ queryKey: ['all-lab-tests'] });
                }
            )
            .subscribe();

        // Subscribe to orders changes
        const ordersChannel = supabase
            .channel('orders_changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'orders' },
                () => {
                    queryClient.invalidateQueries({ queryKey: ['orders'] });
                    queryClient.invalidateQueries({ queryKey: ['all-orders'] });
                }
            )
            .subscribe();

        // Subscribe to packages changes
        const packagesChannel = supabase
            .channel('packages_changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'test_packages' },
                () => {
                    queryClient.invalidateQueries({ queryKey: ['packages'] });
                    queryClient.invalidateQueries({ queryKey: ['all-packages'] });
                }
            )
            .subscribe();

        // Subscribe to order_items changes
        const orderItemsChannel = supabase
            .channel('order_items_changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'order_items' },
                (payload) => {
                    // Invalidate specific order items if we have the order_id
                    if (payload.new && (payload.new as any).order_id) {
                        queryClient.invalidateQueries({ queryKey: ['order-items', (payload.new as any).order_id] });
                    } else {
                        queryClient.invalidateQueries({ queryKey: ['order-items'] });
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(labTestsChannel);
            supabase.removeChannel(ordersChannel);
            supabase.removeChannel(packagesChannel);
            supabase.removeChannel(orderItemsChannel);
        };
    }, [queryClient]);
}
