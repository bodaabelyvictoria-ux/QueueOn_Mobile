COMMIT;
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'admin';
ALTER TYPE request_category ADD VALUE IF NOT EXISTS 'migraciones';
ALTER TYPE request_category ADD VALUE IF NOT EXISTS 'municipality';
ALTER TYPE request_category ADD VALUE IF NOT EXISTS 'restaurant';
BEGIN;

-- 2. Crear los nuevos Enums (Manejando si ya existen con un bloque DO)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'verification_status_enum') THEN
        CREATE TYPE verification_status_enum AS ENUM ('pending', 'validated', 'blocked');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'queue_range_enum') THEN
        CREATE TYPE queue_range_enum AS ENUM ('1-5', '6-10', '11-20', '20+');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_status_enum') THEN
        CREATE TYPE payment_status_enum AS ENUM ('pending', 'paid');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_method_enum') THEN
        CREATE TYPE payment_method_enum AS ENUM ('yape', 'plin', 'cash');
    END IF;
END
$$;

-- 3. Alterar la tabla PROFILES
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS verification_status verification_status_enum NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS dni_url text,
  ADD COLUMN IF NOT EXISTS selfie_url text;

-- 4. Alterar la tabla QUEUE_REQUESTS
ALTER TABLE queue_requests
  ADD COLUMN IF NOT EXISTS provider_visual_description text,
  ADD COLUMN IF NOT EXISTS queue_range queue_range_enum,
  ADD COLUMN IF NOT EXISTS evidence_photo_url text,
  ADD COLUMN IF NOT EXISTS payment_status payment_status_enum NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS payment_method payment_method_enum,
  ADD COLUMN IF NOT EXISTS accepted_at timestamptz,
  ADD COLUMN IF NOT EXISTS in_progress_at timestamptz,
  ADD COLUMN IF NOT EXISTS completed_at timestamptz;

-- 5. Crear la tabla USER_PENALTIES
CREATE TABLE IF NOT EXISTS user_penalties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  request_id uuid NOT NULL REFERENCES queue_requests(id) ON DELETE CASCADE,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Activar seguridad (RLS)
ALTER TABLE user_penalties ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas si existen para evitar duplicados y crearlas limpias
DROP POLICY IF EXISTS "Usuarios ven sus propias penalidades" ON user_penalties;
CREATE POLICY "Usuarios ven sus propias penalidades" ON user_penalties
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admin puede ver y gestionar todas las penalidades" ON user_penalties;
CREATE POLICY "Admin puede ver y gestionar todas las penalidades" ON user_penalties
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role::text = 'admin')
  );