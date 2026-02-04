-- Update test_packages table with better structure
ALTER TABLE public.test_packages ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'General';
ALTER TABLE public.test_packages ADD COLUMN IF NOT EXISTS price INTEGER DEFAULT 0;
ALTER TABLE public.test_packages ADD COLUMN IF NOT EXISTS original_price INTEGER DEFAULT 0;

-- Clear existing packages to avoid conflicts
DELETE FROM public.package_items;
DELETE FROM public.test_packages;

-- Add some sample packages
INSERT INTO public.test_packages (name, description, category, price, original_price, discount_percentage, is_active) VALUES
('Basic Health Checkup', 'Essential tests for general health monitoring including CBC, Blood Sugar, and Urine test', 'General', 800, 1000, 20, true),
('Diabetes Package', 'Comprehensive diabetes monitoring with Fasting Sugar, HbA1c, and Lipid Profile', 'Diabetes', 1200, 1500, 20, true),
('Heart Health Package', 'Complete cardiac assessment including Lipid Profile, ECG, and Troponin', 'Cardiac', 1800, 2200, 18, true),
('Joint Pain Package', 'Tests for joint and bone health including CRP, Rheumatoid Factor, and Vitamin D', 'Orthopedic', 1400, 1700, 18, true),
('Women Health Package', 'Comprehensive women health screening including hormones and vitamins', 'Women Health', 2000, 2500, 20, true),
('Senior Citizen Package', 'Complete health checkup designed for seniors with all essential tests', 'Senior Care', 2200, 2800, 21, true);;
