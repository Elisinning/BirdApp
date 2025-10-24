CREATE TABLE direccions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    distrito VARCHAR(200),
    ciudad VARCHAR(200),
    carrera VARCHAR(250),
    calle VARCHAR(120),
    complemento VARCHAR(200),
    numero BIGINT
);