-- Fix permissive RLS policies - require valid data for inserts
DROP POLICY IF EXISTS "Users can create orders" ON public.orders;
DROP POLICY IF EXISTS "Users can create order items" ON public.order_items;
-- Orders can be created by anyone but must have valid patient name
CREATE POLICY "Anyone can create orders with valid data" ON public.orders 
FOR INSERT WITH CHECK (
  patient_name IS NOT NULL AND length(trim(patient_name)) > 0
);
-- Order items must reference valid orders
CREATE POLICY "Anyone can create order items for valid orders" ON public.order_items 
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id)
);
