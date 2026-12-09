-- Agregamos los nuevos servicios al ENUM existente
ALTER TYPE request_category ADD VALUE IF NOT EXISTS 'reniec';
ALTER TYPE request_category ADD VALUE IF NOT EXISTS 'sunarp';
ALTER TYPE request_category ADD VALUE IF NOT EXISTS 'banco';
ALTER TYPE request_category ADD VALUE IF NOT EXISTS 'concierto';