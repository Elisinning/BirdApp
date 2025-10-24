-- Crear tabla de seguimientos
CREATE TABLE seguimientos (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    ave_id BIGINT NOT NULL,
    usuario_id BIGINT NOT NULL,
    peso DOUBLE NOT NULL,
    estado_salud VARCHAR(50) NOT NULL,
    fecha_seguimiento DATETIME NOT NULL,
    comentarios TEXT,
    fecha_registro DATETIME NOT NULL,
    FOREIGN KEY (ave_id) REFERENCES aves(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES users(id) ON DELETE CASCADE
); 