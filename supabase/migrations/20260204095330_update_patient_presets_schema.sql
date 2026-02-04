-- Add ID image field to patient presets and remove email
ALTER TABLE public.patient_presets ADD COLUMN IF NOT EXISTS patient_id_image TEXT;
ALTER TABLE public.patient_presets DROP COLUMN IF EXISTS patient_email;;
