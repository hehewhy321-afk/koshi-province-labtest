-- Add ID image field to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS patient_id_image_url TEXT;

-- Create patient presets table for saving patient details
CREATE TABLE IF NOT EXISTS public.patient_presets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  preset_name TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  patient_phone TEXT,
  patient_email TEXT,
  patient_address TEXT,
  patient_province TEXT,
  patient_district TEXT,
  patient_ward TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS for patient presets
ALTER TABLE public.patient_presets ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for patient presets
CREATE POLICY "Users can manage their own presets" ON public.patient_presets 
FOR ALL USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_patient_presets_updated_at BEFORE UPDATE ON public.patient_presets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();;
