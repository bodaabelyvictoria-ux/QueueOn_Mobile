-- =================================================================================
-- ÉPICA 1: MODELADO DE DATOS (CATÁLOGOS DINÁMICOS)
-- =================================================================================

-- 1. CREACIÓN DE TABLAS
-- =================================================================================

-- Tabla de Distritos
CREATE TABLE public.districts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL, -- Agregado para mantener compatibilidad con el enum 'district_enum'
    name TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabla de Servicios
CREATE TABLE public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL, -- Agregado para mantener compatibilidad con 'request_category'
    name TEXT NOT NULL,
    base_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    extra_block_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabla de Rangos de Fila (Queue Ranges)
CREATE TABLE public.queue_ranges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL, -- Agregado para mantener compatibilidad con 'queue_range_enum'
    range_label TEXT NOT NULL,
    min_people INTEGER NOT NULL,
    max_people INTEGER,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =================================================================================
-- 2. SEGURIDAD (Row Level Security - RLS)
-- =================================================================================

ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue_ranges ENABLE ROW LEVEL SECURITY;

-- Políticas para Distritos
CREATE POLICY "Lectura pública de distritos activos" 
ON public.districts FOR SELECT USING (true);

CREATE POLICY "Admin puede gestionar distritos" 
ON public.districts FOR ALL 
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Políticas para Servicios
CREATE POLICY "Lectura pública de servicios activos" 
ON public.services FOR SELECT USING (true);

CREATE POLICY "Admin puede gestionar servicios" 
ON public.services FOR ALL 
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Políticas para Rangos de Fila
CREATE POLICY "Lectura pública de rangos" 
ON public.queue_ranges FOR SELECT USING (true);

CREATE POLICY "Admin puede gestionar rangos" 
ON public.queue_ranges FOR ALL 
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Triggers para `updated_at`
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_districts_updated_at
    BEFORE UPDATE ON public.districts
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER update_services_updated_at
    BEFORE UPDATE ON public.services
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER update_queue_ranges_updated_at
    BEFORE UPDATE ON public.queue_ranges
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- =================================================================================
-- 3. MIGRACIÓN / SEED (Inserción Inicial adaptada al código)
-- =================================================================================

INSERT INTO public.districts (slug, name) VALUES 
('miraflores', 'Miraflores'),
('san_isidro', 'San Isidro'),
('santiago_de_surco', 'Santiago de Surco'),
('san_miguel', 'San Miguel'),
('centro_de_lima', 'Centro de Lima')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.services (slug, name, base_price, extra_block_price) VALUES 
('reniec', 'RENIEC', 20.00, 10.00),
('sunarp', 'SUNARP', 20.00, 10.00),
('banco', 'BANCO', 15.00, 8.00),
('migraciones', 'MIGRACIONES', 25.00, 12.00),
('municipality', 'MUNICIPALIDAD', 20.00, 10.00),
('concierto', 'CONCIERTO', 30.00, 15.00)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.queue_ranges (slug, range_label, min_people, max_people) VALUES 
('0-5', '0 a 5 personas', 0, 5),
('6-10', '6 a 10 personas', 6, 10),
('11-20', '11 a 20 personas', 11, 20),
('21-30', '21 a 30 personas', 21, 30),
('31-50', '31 a 50 personas', 31, 50),
('51-80', '51 a 80 personas', 51, 80),
('81-120', '81 a 120 personas', 81, 120),
('120+', 'Más de 120 personas', 121, NULL)
ON CONFLICT (slug) DO NOTHING;
