-- Add ward field to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS patient_ward TEXT;

-- Update profiles table to use ward instead of city for consistency
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS ward TEXT;

-- Update the trigger function to handle simplified profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, phone, email)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    new.email
  );
  RETURN new;
END;
$$ language plpgsql security definer;;
