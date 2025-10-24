-- Crear tabla de especies
CREATE TABLE especies (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    nombre_cientifico VARCHAR(200) NOT NULL,
    nombre_comun VARCHAR(200) NOT NULL,
    descripcion VARCHAR(500)
);

-- Crear tabla de aves
CREATE TABLE aves (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    nombre TEXT NOT NULL,
    especie_id BIGINT,
    descripcion VARCHAR(500),
    FOREIGN KEY (especie_id) REFERENCES especies(id) ON DELETE SET NULL
);

-- Crear tabla de relación user_aves
CREATE TABLE user_aves (
    user_id BIGINT NOT NULL,
    ave_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, ave_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (ave_id) REFERENCES aves(id) ON DELETE CASCADE
); 