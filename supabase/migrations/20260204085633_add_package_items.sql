-- Add package items for Basic Health Checkup
INSERT INTO public.package_items (package_id, test_id)
SELECT 
    (SELECT id FROM public.test_packages WHERE name = 'Basic Health Checkup'),
    id
FROM public.lab_tests 
WHERE test_name IN ('Complete Blood Count (CBC)', 'Blood Sugar (Fasting)', 'Urine Routine Examination');

-- Add package items for Diabetes Package
INSERT INTO public.package_items (package_id, test_id)
SELECT 
    (SELECT id FROM public.test_packages WHERE name = 'Diabetes Package'),
    id
FROM public.lab_tests 
WHERE test_name IN ('Blood Sugar (Fasting)', 'HbA1c (Glycated Hemoglobin)', 'Lipid Profile');

-- Add package items for Heart Health Package
INSERT INTO public.package_items (package_id, test_id)
SELECT 
    (SELECT id FROM public.test_packages WHERE name = 'Heart Health Package'),
    id
FROM public.lab_tests 
WHERE test_name IN ('Lipid Profile', 'Troponin I', 'C-Reactive Protein (CRP)');

-- Add package items for Joint Pain Package
INSERT INTO public.package_items (package_id, test_id)
SELECT 
    (SELECT id FROM public.test_packages WHERE name = 'Joint Pain Package'),
    id
FROM public.lab_tests 
WHERE test_name IN ('C-Reactive Protein (CRP)', 'Rheumatoid Factor (RF)', 'Vitamin D3');;
