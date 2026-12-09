-- 1. Creamos el ENUM estimacion de tiempo
CREATE TYPE estimated_duration_enum AS ENUM ('2_hours', '4_hours', '6_hours', '8_hours', '8_plus_hours');

-- 2. Agregamos la columna a la tabla (sin NOT NULL temporalmente para no romper los registros que ya se crearon en las pruebas)
ALTER TABLE queue_requests ADD COLUMN estimated_duration estimated_duration_enum;