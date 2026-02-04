-- Add address fields to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS district TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS province TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS postal_code TEXT;

-- Add address fields to orders table for patient address
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS patient_address TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS patient_city TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS patient_district TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS patient_province TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS patient_postal_code TEXT;;
