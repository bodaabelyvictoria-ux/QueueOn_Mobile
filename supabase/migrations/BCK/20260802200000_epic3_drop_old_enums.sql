-- Épica 3: Eliminar columnas antiguas heredadas de queue_requests (Fase Contract)

-- IMPORTANTE: Antes de hacer esto, aseguramos que todas las inserciones futuras usen district_id, service_id y queue_range_id.

ALTER TABLE public.queue_requests 
  DROP COLUMN IF EXISTS district,
  DROP COLUMN IF EXISTS category,
  DROP COLUMN IF EXISTS queue_range;
