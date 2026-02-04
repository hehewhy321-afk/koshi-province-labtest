import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { LabTest } from '@/contexts/CartContext';

export function useLabTests() {
  return useQuery({
    queryKey: ['lab-tests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lab_tests')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true })
        .order('test_name', { ascending: true });

      if (error) throw error;
      return data as LabTest[];
    },
  });
}

export function useAllLabTests() {
  return useQuery({
    queryKey: ['all-lab-tests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lab_tests')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true })
        .order('test_name', { ascending: true });

      if (error) throw error;
      return data as LabTest[];
    },
  });
}

export function useCreateLabTest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (test: Omit<LabTest, 'id' | 'is_active'>) => {
      const { data, error } = await supabase.from('lab_tests').insert(test).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-tests'] });
      queryClient.invalidateQueries({ queryKey: ['all-lab-tests'] });
    },
  });
}

export function useUpdateLabTest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...test }: Partial<LabTest> & { id: string }) => {
      const { data, error } = await supabase.from('lab_tests').update(test).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-tests'] });
      queryClient.invalidateQueries({ queryKey: ['all-lab-tests'] });
    },
  });
}

export function useDeleteLabTest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lab_tests').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-tests'] });
      queryClient.invalidateQueries({ queryKey: ['all-lab-tests'] });
    },
  });
}

export function useBulkCreateLabTests() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tests: Omit<LabTest, 'id' | 'is_active'>[]) => {
      const { data, error } = await supabase.from('lab_tests').insert(tests).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-tests'] });
      queryClient.invalidateQueries({ queryKey: ['all-lab-tests'] });
    },
  });
}
