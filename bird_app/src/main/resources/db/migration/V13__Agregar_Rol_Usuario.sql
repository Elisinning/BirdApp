-- Agregar columna role a la tabla users como VARCHAR
ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'USER';
