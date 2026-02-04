-- Update RLS policies to allow guest orders (where user_id is null)

-- Drop existing orders policies
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can create orders" ON public.orders;

-- Create new policies that allow guest orders
CREATE POLICY "Users can view own orders or guest orders" ON public.orders 
FOR SELECT USING (
  auth.uid() = user_id OR user_id IS NULL
);

CREATE POLICY "Anyone can create orders" ON public.orders 
FOR INSERT WITH CHECK (true);

-- Update order items policies to allow guest order items
DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can create order items" ON public.order_items;

CREATE POLICY "Users can view order items" ON public.order_items 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE id = order_id 
    AND (user_id = auth.uid() OR user_id IS NULL)
  )
);

CREATE POLICY "Anyone can create order items" ON public.order_items 
FOR INSERT WITH CHECK (true);