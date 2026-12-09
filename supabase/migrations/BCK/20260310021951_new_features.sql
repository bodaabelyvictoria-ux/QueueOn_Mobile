-- 1. Asegurar que los buckets existan con la privacidad correcta
INSERT INTO
  storage.buckets (id, name, public)
VALUES
  (
    'provider_documents',
    'provider_documents',
    false
  ) ON CONFLICT (id) DO
UPDATE
SET
  public = false;

INSERT INTO
  storage.buckets (id, name, public)
VALUES
  ('service_evidences', 'service_evidences', true) ON CONFLICT (id) DO
UPDATE
SET
  public = true;

-- ==========================================
-- 2. REGLAS PARA: provider_documents (PRIVADO)
-- ==========================================
-- Limpieza por si ejecutamos el script más de una vez
DROP POLICY IF EXISTS "Propietario puede subir sus documentos" ON storage.objects;

DROP POLICY IF EXISTS "Propietario puede ver sus documentos" ON storage.objects;

DROP POLICY IF EXISTS "Admin puede ver todos los documentos" ON storage.objects;

-- Regla A: El usuario (owner) solo puede subir fotos a su propio nombre
CREATE POLICY "Propietario puede subir sus documentos" ON storage.objects FOR
INSERT
  WITH CHECK (
    bucket_id = 'provider_documents'
    AND auth.uid() = owner
  );

-- Regla B: El usuario solo puede leer/ver sus propias fotos
CREATE POLICY "Propietario puede ver sus documentos" ON storage.objects FOR
SELECT
  USING (
    bucket_id = 'provider_documents'
    AND auth.uid() = owner
  );

-- Regla C: El Administrador tiene llave maestra para ver los DNIs de todos
CREATE POLICY "Admin puede ver todos los documentos" ON storage.objects FOR
SELECT
  USING (
    bucket_id = 'provider_documents'
    AND EXISTS (
      SELECT
        1
      FROM
        public.profiles
      WHERE
        id = auth.uid()
        AND role :: text = 'admin'
    )
  );

-- ==========================================
-- 3. REGLAS PARA: service_evidences (PÚBLICO/AUTENTICADO)
-- ==========================================
DROP POLICY IF EXISTS "Usuarios autenticados pueden ver evidencias" ON storage.objects;

DROP POLICY IF EXISTS "Usuarios autenticados pueden subir evidencias" ON storage.objects;

-- Regla D: Cualquier persona logueada en la app puede ver las fotos de las colas
CREATE POLICY "Usuarios autenticados pueden ver evidencias" ON storage.objects FOR
SELECT
  USING (
    bucket_id = 'service_evidences'
    AND auth.role() = 'authenticated'
  );

-- Regla E: Cualquier persona logueada puede subir una foto de evidencia
CREATE POLICY "Usuarios autenticados pueden subir evidencias" ON storage.objects FOR
INSERT
  WITH CHECK (
    bucket_id = 'service_evidences'
    AND auth.role() = 'authenticated'
  );