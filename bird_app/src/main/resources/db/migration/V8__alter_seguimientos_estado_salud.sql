-- Primero, convertimos los valores existentes a minúsculas para mantener consistencia
UPDATE seguimientos 
SET estado_salud = LOWER(estado_salud);
 
-- Modificamos la columna para que sea un ENUM
ALTER TABLE seguimientos 
MODIFY COLUMN estado_salud ENUM('excelente', 'bueno', 'regular', 'malo', 'critico') NOT NULL; 