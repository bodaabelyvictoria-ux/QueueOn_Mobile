-- =================================================================================
-- ÉPICA 1 (PARTE 2): RELACIONAR QUEUE_REQUESTS CON LOS NUEVOS CATÁLOGOS
-- =================================================================================
-- Estrategia: "Expand and Contract" (Cero tiempo de inactividad)
-- 1. Agregamos las nuevas columnas (UUIDs).
-- 2. Migramos los datos usando los enums antiguos mapeados al 'slug'.
-- 3. (Las columnas viejas se borrarán en un futuro tras actualizar el frontend).
-- =================================================================================

-- 1. EXPANDIR: Agregar nuevas columnas como Foreign Keys (Nulables temporalmente)
ALTER TABLE public.queue_requests 
ADD COLUMN district_id UUID REFERENCES public.districts(id) ON DELETE RESTRICT,
ADD COLUMN service_id UUID REFERENCES public.services(id) ON DELETE RESTRICT,
ADD COLUMN queue_range_id UUID REFERENCES public.queue_ranges(id) ON DELETE RESTRICT;

-- Si también deseas migrar el distrito de los perfiles de usuario, descomenta esto:
ALTER TABLE public.profiles 
 ADD COLUMN district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL;

-- 2. MIGRAR: Poblar las nuevas columnas basadas en los Enums actuales (usando el 'slug')
-- Mapeo de Distritos
UPDATE public.queue_requests qr
SET district_id = d.id
FROM public.districts d
WHERE qr.district::text = d.slug;

-- Mapeo de Servicios (antes Categories)
UPDATE public.queue_requests qr
SET service_id = s.id
FROM public.services s
WHERE qr.category::text = s.slug;

-- Mapeo de Queue Ranges
UPDATE public.queue_requests qr
SET queue_range_id = q.id
FROM public.queue_ranges q
WHERE qr.queue_range::text = q.slug;

-- Migración en Profiles (si aplicaste la columna arriba)
UPDATE public.profiles p
 SET district_id = d.id
 FROM public.districts d
 WHERE p.district::text = d.slug;

-- 3. RESTRICCIONES: Asegurar que los datos obligatorios no sean nulos
-- Nota: Asegúrate de que todos los registros hayan hecho match. 
-- Si tenías un enum 'other' que no metimos en el seed, deberás insertarlo primero en services.
       ALTER TABLE public.queue_requests  
       ALTER COLUMN district_id SET NOT NULL,
       ALTER COLUMN service_id SET NOT NULL;

-- 4. ÍNDICES: Mejorar el rendimiento de las consultas por foreign keys
CREATE INDEX IF NOT EXISTS idx_queue_requests_district_id ON public.queue_requests USING btree (district_id);
CREATE INDEX IF NOT EXISTS idx_queue_requests_service_id ON public.queue_requests USING btree (service_id);
CREATE INDEX IF NOT EXISTS idx_queue_requests_queue_range_id ON public.queue_requests USING btree (queue_range_id);

-- IMPORTANTE: Aún NO borramos las columnas antiguas (district, category, queue_range).
-- Las borraremos en una migración futura (Fase "Contract") UNA VEZ QUE el frontend 
-- y los Server Actions (Épica 2 y 3) estén usando `district_id`, `service_id`, etc.
