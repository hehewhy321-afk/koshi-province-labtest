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
    onMutate: async (newTest) => {
      await queryClient.cancelQueries({ queryKey: ['lab-tests'] });
      await queryClient.cancelQueries({ queryKey: ['all-lab-tests'] });
      const previousTests = queryClient.getQueryData<LabTest[]>(['lab-tests']);
      const previousAllTests = queryClient.getQueryData<LabTest[]>(['all-lab-tests']);

      const optimisticTest = { ...newTest, id: Math.random().toString(), is_active: true } as LabTest;

      queryClient.setQueryData(['lab-tests'], (old: LabTest[] | undefined) => [...(old || []), optimisticTest]);
      queryClient.setQueryData(['all-lab-tests'], (old: LabTest[] | undefined) => [...(old || []), optimisticTest]);

      return { previousTests, previousAllTests };
    },
    onError: (err, newTest, context: any) => {
      if (context?.previousTests) queryClient.setQueryData(['lab-tests'], context.previousTests);
      if (context?.previousAllTests) queryClient.setQueryData(['all-lab-tests'], context.previousAllTests);
    },
    onSettled: () => {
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
    onMutate: async (updatedTest) => {
      await queryClient.cancelQueries({ queryKey: ['lab-tests'] });
      await queryClient.cancelQueries({ queryKey: ['all-lab-tests'] });
      const previousTests = queryClient.getQueryData<LabTest[]>(['lab-tests']);
      const previousAllTests = queryClient.getQueryData<LabTest[]>(['all-lab-tests']);

      const updateFn = (old: LabTest[] | undefined) => old?.map(t => t.id === updatedTest.id ? { ...t, ...updatedTest } as LabTest : t);

      queryClient.setQueryData(['lab-tests'], updateFn);
      queryClient.setQueryData(['all-lab-tests'], updateFn);

      return { previousTests, previousAllTests };
    },
    onError: (err, updatedTest, context: any) => {
      if (context?.previousTests) queryClient.setQueryData(['lab-tests'], context.previousTests);
      if (context?.previousAllTests) queryClient.setQueryData(['all-lab-tests'], context.previousAllTests);
    },
    onSettled: () => {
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
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['lab-tests'] });
      await queryClient.cancelQueries({ queryKey: ['all-lab-tests'] });
      const previousTests = queryClient.getQueryData<LabTest[]>(['lab-tests']);
      const previousAllTests = queryClient.getQueryData<LabTest[]>(['all-lab-tests']);

      const filterFn = (old: LabTest[] | undefined) => old?.filter(t => t.id !== id);

      queryClient.setQueryData(['lab-tests'], filterFn);
      queryClient.setQueryData(['all-lab-tests'], filterFn);

      return { previousTests, previousAllTests };
    },
    onError: (err, id, context: any) => {
      if (context?.previousTests) queryClient.setQueryData(['lab-tests'], context.previousTests);
      if (context?.previousAllTests) queryClient.setQueryData(['all-lab-tests'], context.previousAllTests);
    },
    onSettled: () => {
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
