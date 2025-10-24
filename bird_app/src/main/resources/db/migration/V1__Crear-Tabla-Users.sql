CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100),
    password VARCHAR(200),
    name VARCHAR(200),
    email VARCHAR(150),
    cedula VARCHAR(100),
    telefono VARCHAR(100),
    direccion_id BIGINT
);
