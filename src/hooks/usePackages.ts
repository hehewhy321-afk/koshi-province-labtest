import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface TestPackage {
  id: string;
  name: string;
  description: string | null;
  category: string;
  price: number;
  original_price: number;
  discount_percentage: number;
  is_active: boolean;
  created_at: string;
}

export interface PackageItem {
  id: string;
  package_id: string;
  test_id: string;
  test_name?: string;
  test_rate?: number;
  created_at: string;
}

export interface PackageWithTests extends TestPackage {
  tests: PackageItem[];
}

export function usePackages() {
  return useQuery({
    queryKey: ['packages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('test_packages')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true });

      if (error) throw error;
      return data as TestPackage[];
    },
  });
}

export function usePackageWithTests(packageId: string) {
  return useQuery({
    queryKey: ['package-with-tests', packageId],
    queryFn: async () => {
      if (!packageId) return null;

      // Get package details
      const { data: packageData, error: packageError } = await supabase
        .from('test_packages')
        .select('*')
        .eq('id', packageId)
        .single();

      if (packageError) throw packageError;

      // Get package tests with proper join
      const { data: testsData, error: testsError } = await supabase
        .from('package_items')
        .select(`
          id,
          package_id,
          test_id,
          created_at,
          lab_tests!inner (
            test_name,
            rate
          )
        `)
        .eq('package_id', packageId);

      if (testsError) throw testsError;

      const tests = testsData.map(item => ({
        id: item.id,
        package_id: item.package_id,
        test_id: item.test_id,
        created_at: item.created_at,
        test_name: item.lab_tests?.test_name || '',
        test_rate: item.lab_tests?.rate || 0,
      }));

      return {
        ...packageData,
        tests,
      } as PackageWithTests;
    },
    enabled: !!packageId,
  });
}

export function useAllPackages() {
  return useQuery({
    queryKey: ['all-packages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('test_packages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as TestPackage[];
    },
  });
}

export function useCreatePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      name: string;
      description: string;
      category: string;
      price: number;
      original_price: number;
      discount_percentage: number;
      test_ids: string[];
    }) => {
      // Create package
      const { data: packageData, error: packageError } = await supabase
        .from('test_packages')
        .insert({
          name: input.name,
          description: input.description,
          category: input.category,
          price: input.price,
          original_price: input.original_price,
          discount_percentage: input.discount_percentage,
        })
        .select()
        .single();

      if (packageError) throw packageError;

      // Add tests to package
      if (input.test_ids.length > 0) {
        const packageItems = input.test_ids.map(testId => ({
          package_id: packageData.id,
          test_id: testId,
        }));

        const { error: itemsError } = await supabase
          .from('package_items')
          .insert(packageItems);

        if (itemsError) throw itemsError;
      }

      return packageData;
    },
    onMutate: async (newPackage) => {
      await queryClient.cancelQueries({ queryKey: ['packages'] });
      await queryClient.cancelQueries({ queryKey: ['all-packages'] });
      const previousPackages = queryClient.getQueryData<TestPackage[]>(['packages']);
      const previousAllPackages = queryClient.getQueryData<TestPackage[]>(['all-packages']);

      const optimisticPackage = {
        ...newPackage,
        id: Math.random().toString(),
        is_active: true,
        created_at: new Date().toISOString(),
      } as TestPackage;

      queryClient.setQueryData(['packages'], (old: TestPackage[] | undefined) => [...(old || []), optimisticPackage]);
      queryClient.setQueryData(['all-packages'], (old: TestPackage[] | undefined) => [optimisticPackage, ...(old || [])]);

      return { previousPackages, previousAllPackages };
    },
    onError: (err, newPackage, context: any) => {
      if (context?.previousPackages) queryClient.setQueryData(['packages'], context.previousPackages);
      if (context?.previousAllPackages) queryClient.setQueryData(['all-packages'], context.previousAllPackages);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      queryClient.invalidateQueries({ queryKey: ['all-packages'] });
    },
  });
}

export function useUpdatePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      name?: string;
      description?: string;
      category?: string;
      price?: number;
      original_price?: number;
      discount_percentage?: number;
      test_ids?: string[];
    }) => {
      // Update package (only provided fields)
      const updateData: any = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.category !== undefined) updateData.category = input.category;
      if (input.price !== undefined) updateData.price = input.price;
      if (input.original_price !== undefined) updateData.original_price = input.original_price;
      if (input.discount_percentage !== undefined) updateData.discount_percentage = input.discount_percentage;

      const { data: packageData, error: packageError } = await supabase
        .from('test_packages')
        .update(updateData)
        .eq('id', input.id)
        .select()
        .single();

      if (packageError) throw packageError;

      // Only update tests if test_ids is provided
      if (input.test_ids !== undefined) {
        // Remove existing package items
        await supabase
          .from('package_items')
          .delete()
          .eq('package_id', input.id);

        // Add new tests to package
        if (input.test_ids.length > 0) {
          const packageItems = input.test_ids.map(testId => ({
            package_id: input.id,
            test_id: testId,
          }));

          const { error: itemsError } = await supabase
            .from('package_items')
            .insert(packageItems);

          if (itemsError) throw itemsError;
        }
      }

      return packageData;
    },
    onMutate: async (updatedPackage) => {
      await queryClient.cancelQueries({ queryKey: ['packages'] });
      await queryClient.cancelQueries({ queryKey: ['all-packages'] });
      const previousPackages = queryClient.getQueryData<TestPackage[]>(['packages']);
      const previousAllPackages = queryClient.getQueryData<TestPackage[]>(['all-packages']);

      const updateFn = (old: TestPackage[] | undefined) => old?.map(p => p.id === updatedPackage.id ? { ...p, ...updatedPackage } as TestPackage : p);

      queryClient.setQueryData(['packages'], updateFn);
      queryClient.setQueryData(['all-packages'], updateFn);

      return { previousPackages, previousAllPackages };
    },
    onError: (err, updatedPackage, context: any) => {
      if (context?.previousPackages) queryClient.setQueryData(['packages'], context.previousPackages);
      if (context?.previousAllPackages) queryClient.setQueryData(['all-packages'], context.previousAllPackages);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      queryClient.invalidateQueries({ queryKey: ['all-packages'] });
    },
  });
}

export function useDeletePackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (packageId: string) => {
      const { error } = await supabase
        .from('test_packages')
        .delete()
        .eq('id', packageId);

      if (error) throw error;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['packages'] });
      await queryClient.cancelQueries({ queryKey: ['all-packages'] });
      const previousPackages = queryClient.getQueryData<TestPackage[]>(['packages']);
      const previousAllPackages = queryClient.getQueryData<TestPackage[]>(['all-packages']);

      const filterFn = (old: TestPackage[] | undefined) => old?.filter(p => p.id !== id);

      queryClient.setQueryData(['packages'], filterFn);
      queryClient.setQueryData(['all-packages'], filterFn);

      return { previousPackages, previousAllPackages };
    },
    onError: (err, id, context: any) => {
      if (context?.previousPackages) queryClient.setQueryData(['packages'], context.previousPackages);
      if (context?.previousAllPackages) queryClient.setQueryData(['all-packages'], context.previousAllPackages);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      queryClient.invalidateQueries({ queryKey: ['all-packages'] });
    },
  });
}