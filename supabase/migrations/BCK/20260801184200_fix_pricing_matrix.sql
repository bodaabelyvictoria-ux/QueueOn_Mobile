-- =================================================================================
-- CORRECCIÓN ARQUITECTÓNICA: MATRIZ DE PRECIOS (SERVICIOS x DISTRITOS)
-- =================================================================================

-- 1. CREACIÓN DE LA TABLA PIVOTE (RELACIÓN M:N CON PRECIOS)
-- =================================================================================
CREATE TABLE public.service_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
    district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE CASCADE,
    base_price NUMERIC(10, 2) NOT NULL,
    extra_block_price NUMERIC(10, 2) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- Garantizamos que solo exista un precio único por cruce (Servicio + Distrito)
    UNIQUE(service_id, district_id) 
);

-- Índices para búsquedas ultra rápidas
CREATE INDEX IF NOT EXISTS idx_service_prices_service ON public.service_prices USING btree (service_id);
CREATE INDEX IF NOT EXISTS idx_service_prices_district ON public.service_prices USING btree (district_id);

-- =================================================================================
-- 2. SEGURIDAD Y TRIGGERS
-- =================================================================================
ALTER TABLE public.service_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública de precios activos" 
ON public.service_prices FOR SELECT USING (true);

CREATE POLICY "Admin puede gestionar precios" 
ON public.service_prices FOR ALL 
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

CREATE TRIGGER update_service_prices_updated_at
    BEFORE UPDATE ON public.service_prices
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- =================================================================================
-- 3. MIGRACIÓN / SEED DE DATOS (REPLICANDO TU MATRIZ EXACTA)
-- =================================================================================
-- Insertamos explícitamente cada combinación usando la matriz literal proporcionada en pricing.ts
WITH matrix(service_slug, district_slug, base_price, extra_block_price) AS (
    VALUES
    ('reniec', 'miraflores', 15.00, 5.00),
    ('reniec', 'san_isidro', 15.00, 5.00),
    ('reniec', 'santiago_de_surco', 15.00, 5.00),
    ('reniec', 'san_miguel', 15.00, 5.00),
    ('reniec', 'centro_de_lima', 15.00, 5.00),

    ('sunarp', 'miraflores', 15.00, 5.00),
    ('sunarp', 'san_isidro', 15.00, 5.00),
    ('sunarp', 'santiago_de_surco', 15.00, 5.00),
    ('sunarp', 'san_miguel', 15.00, 5.00),
    ('sunarp', 'centro_de_lima', 15.00, 5.00),

    ('banco', 'miraflores', 15.00, 5.00),
    ('banco', 'san_isidro', 15.00, 5.00),
    ('banco', 'santiago_de_surco', 15.00, 5.00),
    ('banco', 'san_miguel', 15.00, 5.00),
    ('banco', 'centro_de_lima', 15.00, 5.00),

    ('migraciones', 'miraflores', 15.00, 5.00),
    ('migraciones', 'san_isidro', 15.00, 5.00),
    ('migraciones', 'santiago_de_surco', 15.00, 5.00),
    ('migraciones', 'san_miguel', 15.00, 5.00),
    ('migraciones', 'centro_de_lima', 15.00, 5.00),

    ('municipality', 'miraflores', 15.00, 5.00),
    ('municipality', 'san_isidro', 15.00, 5.00),
    ('municipality', 'santiago_de_surco', 15.00, 5.00),
    ('municipality', 'san_miguel', 15.00, 5.00),
    ('municipality', 'centro_de_lima', 15.00, 5.00),

    ('concierto', 'miraflores', 20.00, 10.00),
    ('concierto', 'san_isidro', 20.00, 10.00),
    ('concierto', 'santiago_de_surco', 20.00, 10.00),
    ('concierto', 'san_miguel', 25.00, 12.00),
    ('concierto', 'centro_de_lima', 25.00, 12.00)
)
INSERT INTO public.service_prices (service_id, district_id, base_price, extra_block_price)
SELECT s.id, d.id, m.base_price, m.extra_block_price
FROM matrix m
JOIN public.services s ON s.slug = m.service_slug
JOIN public.districts d ON d.slug = m.district_slug
ON CONFLICT (service_id, district_id) DO NOTHING;

-- =================================================================================
-- 4. LIMPIEZA DE TABLA ANTIGUA (ALTER TABLE)
-- =================================================================================
-- Como los precios ya están en `service_prices`, quitamos las columnas de `services`
ALTER TABLE public.services 
DROP COLUMN IF EXISTS base_price,
DROP COLUMN IF EXISTS extra_block_price;
