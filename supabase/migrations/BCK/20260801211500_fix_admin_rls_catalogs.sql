-- Corrige las políticas RLS para administradores en los catálogos

DROP POLICY IF EXISTS "Admin puede gestionar distritos" ON public.districts;
CREATE POLICY "Admin puede gestionar distritos" 
ON public.districts FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Admin puede gestionar servicios" ON public.services;
CREATE POLICY "Admin puede gestionar servicios" 
ON public.services FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Admin puede gestionar rangos" ON public.queue_ranges;
CREATE POLICY "Admin puede gestionar rangos" 
ON public.queue_ranges FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Admin puede gestionar precios" ON public.service_prices;
CREATE POLICY "Admin puede gestionar precios" 
ON public.service_prices FOR ALL 
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
