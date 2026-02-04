import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface PatientPreset {
  id: string;
  user_id: string;
  preset_name: string;
  patient_name: string;
  patient_phone: string | null;
  patient_address: string | null;
  patient_province: string | null;
  patient_district: string | null;
  patient_ward: string | null;
  patient_id_image: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatePatientPresetInput {
  preset_name: string;
  patient_name: string;
  patient_phone?: string;
  patient_address: string;
  patient_province: string;
  patient_district: string;
  patient_ward: string;
  patient_id_image?: string;
  is_default?: boolean;
}

export function usePatientPresets() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['patient-presets', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('patient_presets')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })
        .order('updated_at', { ascending: false });

      if (error) throw error;
      return data as PatientPreset[];
    },
    enabled: !!user,
  });
}

export function useCreatePatientPreset() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: CreatePatientPresetInput) => {
      if (!user) throw new Error('User not authenticated');

      // If setting as default, unset other defaults first
      if (input.is_default) {
        await supabase
          .from('patient_presets')
          .update({ is_default: false })
          .eq('user_id', user.id);
      }

      const { data, error } = await supabase
        .from('patient_presets')
        .insert({
          user_id: user.id,
          ...input,
        })
        .select()
        .single();

      if (error) throw error;
      return data as PatientPreset;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-presets'] });
    },
  });
}

export function useUpdatePatientPreset() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: { id: string } & Partial<CreatePatientPresetInput>) => {
      if (!user) throw new Error('User not authenticated');

      // If setting as default, unset other defaults first
      if (input.is_default) {
        await supabase
          .from('patient_presets')
          .update({ is_default: false })
          .eq('user_id', user.id);
      }

      const { data, error } = await supabase
        .from('patient_presets')
        .update(input)
        .eq('id', input.id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;
      return data as PatientPreset;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-presets'] });
    },
  });
}

export function useDeletePatientPreset() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (presetId: string) => {
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('patient_presets')
        .delete()
        .eq('id', presetId)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-presets'] });
    },
  });
}