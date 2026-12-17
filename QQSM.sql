-- =====================================================
--  Juego de preguntas con comodines (MySQL 8 / MariaDB 10.4+)
-- =====================================================
DROP DATABASE IF EXISTS QQSM;
CREATE DATABASE QQSM CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE QQSM;

-- =====================================================
--  1. TABLAS DEL DIAGRAMA ORIGINAL
-- =====================================================

-- Respuesta
CREATE TABLE Respuesta (
    id_respuesta    INT AUTO_INCREMENT PRIMARY KEY,
    texto_respuesta VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- Pregunta
-- dificultad: 1 (muy fácil) a 5 (muy difícil). Coincide con la ronda en la que sale.
CREATE TABLE Pregunta (
    id_pregunta           INT AUTO_INCREMENT PRIMARY KEY,
    texto_pregunta        VARCHAR(255) NOT NULL,
    id_respuesta_correcta INT NOT NULL,
    categoria             VARCHAR(50)  NOT NULL,
    dificultad            TINYINT UNSIGNED NOT NULL,
    CONSTRAINT chk_pregunta_dificultad CHECK (dificultad BETWEEN 1 AND 5),
    CONSTRAINT fk_pregunta_respuesta_correcta
        FOREIGN KEY (id_respuesta_correcta) REFERENCES Respuesta(id_respuesta)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Respuestas_pregunta: las 4 opciones posibles de cada pregunta
CREATE TABLE Respuestas_pregunta (
    id_pregunta  INT NOT NULL,
    id_respuesta INT NOT NULL,
    PRIMARY KEY (id_pregunta, id_respuesta),
    CONSTRAINT fk_rp_pregunta
        FOREIGN KEY (id_pregunta) REFERENCES Pregunta(id_pregunta)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_rp_respuesta
        FOREIGN KEY (id_respuesta) REFERENCES Respuesta(id_respuesta)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- User (rol: FALSE = usuario, TRUE = admin)
CREATE TABLE `User` (
    id_user INT AUTO_INCREMENT PRIMARY KEY,
    nombre  VARCHAR(50) NOT NULL UNIQUE,
    email   VARCHAR(100) NOT NULL UNIQUE,
    pass    VARCHAR(255) NOT NULL,
    rol     BOOLEAN NOT NULL DEFAULT FALSE
) ENGINE=InnoDB;

-- =====================================================
--  2. TABLAS NUEVAS PARA LAS REGLAS DEL JUEGO
-- =====================================================

-- Premio: lo que se gana al acertar cada ronda ("cada acierto incrementa el premio")
CREATE TABLE Premio (
    ronda   TINYINT UNSIGNED PRIMARY KEY,
    importe INT UNSIGNED NOT NULL
) ENGINE=InnoDB;

-- Comodin: catálogo de comodines
CREATE TABLE Comodin (
    id_comodin  INT AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(50)  NOT NULL UNIQUE,
    descripcion VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- Partida: una partida de un usuario
-- Un fallo pone estado = 'perdida' y finaliza la partida.
CREATE TABLE Partida (
    id_partida       INT AUTO_INCREMENT PRIMARY KEY,
    id_user          INT NOT NULL,
    fecha_inicio     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_fin        DATETIME NULL,
    ronda_actual     TINYINT UNSIGNED NOT NULL DEFAULT 1,
    premio_acumulado INT UNSIGNED NOT NULL DEFAULT 0,
    estado           ENUM('en_curso', 'ganada', 'perdida') NOT NULL DEFAULT 'en_curso',
    CONSTRAINT fk_partida_user
        FOREIGN KEY (id_user) REFERENCES `User`(id_user)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- Partida_pregunta: preguntas que han salido en una partida y cómo se respondieron
--  * PK (id_partida, id_pregunta)  -> una pregunta NO se repite en la misma partida
--  * UNIQUE (id_partida, ronda)    -> una sola pregunta por ronda
--  * id_respuesta_fallida          -> primer intento fallido (solo si se usó "Segunda oportunidad")
--  * id_respuesta_elegida          -> respuesta definitiva
--  * correcta                      -> NULL mientras no se ha respondido
--  * Las FK compuestas garantizan que la respuesta elegida pertenece a esa pregunta
CREATE TABLE Partida_pregunta (
    id_partida           INT NOT NULL,
    id_pregunta          INT NOT NULL,
    ronda                TINYINT UNSIGNED NOT NULL,
    id_respuesta_fallida INT NULL,
    id_respuesta_elegida INT NULL,
    correcta             BOOLEAN NULL,
    PRIMARY KEY (id_partida, id_pregunta),
    UNIQUE KEY uq_partida_ronda (id_partida, ronda),
    CONSTRAINT fk_pp_partida
        FOREIGN KEY (id_partida) REFERENCES Partida(id_partida)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_pp_pregunta
        FOREIGN KEY (id_pregunta) REFERENCES Pregunta(id_pregunta)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_pp_elegida
        FOREIGN KEY (id_pregunta, id_respuesta_elegida)
        REFERENCES Respuestas_pregunta(id_pregunta, id_respuesta),
    CONSTRAINT fk_pp_fallida
        FOREIGN KEY (id_pregunta, id_respuesta_fallida)
        REFERENCES Respuestas_pregunta(id_pregunta, id_respuesta)
) ENGINE=InnoDB;

-- Partida_comodin: comodines usados en una partida
--  * PK (id_partida, id_comodin) -> cada comodín solo se puede usar UNA vez por partida
--  * id_pregunta                 -> en qué pregunta se usó
CREATE TABLE Partida_comodin (
    id_partida  INT NOT NULL,
    id_comodin  INT NOT NULL,
    id_pregunta INT NOT NULL,
    PRIMARY KEY (id_partida, id_comodin),
    CONSTRAINT fk_pc_comodin
        FOREIGN KEY (id_comodin) REFERENCES Comodin(id_comodin)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_pc_partida_pregunta
        FOREIGN KEY (id_partida, id_pregunta)
        REFERENCES Partida_pregunta(id_partida, id_pregunta)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- Respuesta_eliminada: las 2 respuestas incorrectas que quitó el comodín 50:50
-- (se guardan para que sigan ocultas si el jugador recarga la página)
CREATE TABLE Respuesta_eliminada (
    id_partida   INT NOT NULL,
    id_pregunta  INT NOT NULL,
    id_respuesta INT NOT NULL,
    PRIMARY KEY (id_partida, id_pregunta, id_respuesta),
    CONSTRAINT fk_re_partida_pregunta
        FOREIGN KEY (id_partida, id_pregunta)
        REFERENCES Partida_pregunta(id_partida, id_pregunta)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_re_opcion
        FOREIGN KEY (id_pregunta, id_respuesta)
        REFERENCES Respuestas_pregunta(id_pregunta, id_respuesta)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
--  3. DATOS DE EJEMPLO
-- =====================================================

-- Usuarios
INSERT INTO `User` (id_user, nombre, email, pass, rol) VALUES
(1, 'Laura', 'lauritadinamita@gmail.com', '1234', FALSE),
(2, 'Carlos', 'carlitosfiniquito@gmail.com', '1234', FALSE),
(3, 'Admin', 'admin@gmail.com', '1234', TRUE);

-- Premios por ronda (5 rondas, ajusta los importes a tu gusto)
INSERT INTO Premio (ronda, importe) VALUES
(1, 100),
(2, 1000),
(3, 10000),
(4, 100000),
(5, 1000000);

-- Comodines
INSERT INTO Comodin (id_comodin, nombre, descripcion) VALUES
(1, '50:50',                'Elimina dos respuestas incorrectas'),
(2, 'Consultar al público', 'Devuelve porcentajes aleatorios de votación'),
(3, 'Segunda oportunidad',  'Permite responder de nuevo si se falla');

-- Respuestas (4 opciones por pregunta; la pregunta n usa los ids 4n-3 a 4n)
INSERT INTO Respuesta (id_respuesta, texto_respuesta) VALUES
-- P1
(1,  'Madrid'),
(2,  'París'),
(3,  'Roma'),
(4,  'Berlín'),
-- P2
(5,  'Cinco'),
(6,  'Seis'),
(7,  'Siete'),
(8,  'Ocho'),
-- P3
(9,  'Siete'),
(10, 'Ocho'),
(11, 'Nueve'),
(12, 'Diez'),
-- P4
(13, 'HyperText Markup Language'),
(14, 'High Tech Modern Language'),
(15, 'HyperTransfer Markup Language'),
(16, 'Home Tool Markup Language'),
-- P5
(17, 'Vincent van Gogh'),
(18, 'Pablo Picasso'),
(19, 'Leonardo da Vinci'),
(20, 'Miguel Ángel'),
-- P6
(21, 'Atlántico'),
(22, 'Índico'),
(23, 'Pacífico'),
(24, 'Ártico'),
-- P7
(25, '1965'),
(26, '1969'),
(27, '1972'),
(28, '1959'),
-- P8
(29, 'Plata'),
(30, 'Oro'),
(31, 'Aluminio'),
(32, 'Argón'),
-- P9
(33, 'Benito Pérez Galdós'),
(34, 'Leopoldo Alas "Clarín"'),
(35, 'Emilia Pardo Bazán'),
(36, 'Miguel de Unamuno'),
-- P10
(37, '1808'),
(38, '1789'),
(39, '1812'),
(40, '1823');

-- Preguntas (2 por nivel de dificultad)
INSERT INTO Pregunta (id_pregunta, texto_pregunta, id_respuesta_correcta, categoria, dificultad) VALUES
(1,  '¿Cuál es la capital de Francia?',                       2,  'Geografía',  1),
(2,  '¿Cuántos días tiene una semana?',                       7,  'General',    1),
(3,  '¿Cuántos planetas tiene el Sistema Solar?',             10, 'Ciencia',    2),
(4,  '¿Qué significan las siglas HTML?',                      13, 'Informática',2),
(5,  '¿Quién pintó La Gioconda?',                             19, 'Arte',       3),
(6,  '¿Cuál es el océano más grande del mundo?',              23, 'Geografía',  3),
(7,  '¿En qué año llegó el ser humano a la Luna?',            26, 'Historia',   4),
(8,  '¿Qué elemento químico tiene el símbolo Au?',            30, 'Ciencia',    4),
(9,  '¿Quién escribió "La Regenta"?',                         34, 'Literatura', 5),
(10, '¿En qué año se promulgó la Constitución de Cádiz?',     39, 'Historia',   5);

-- Opciones de cada pregunta
INSERT INTO Respuestas_pregunta (id_pregunta, id_respuesta) VALUES
(1,  1),  (1,  2),  (1,  3),  (1,  4),
(2,  5),  (2,  6),  (2,  7),  (2,  8),
(3,  9),  (3,  10), (3,  11), (3,  12),
(4,  13), (4,  14), (4,  15), (4,  16),
(5,  17), (5,  18), (5,  19), (5,  20),
(6,  21), (6,  22), (6,  23), (6,  24),
(7,  25), (7,  26), (7,  27), (7,  28),
(8,  29), (8,  30), (8,  31), (8,  32),
(9,  33), (9,  34), (9,  35), (9,  36),
(10, 37), (10, 38), (10, 39), (10, 40);

-- =====================================================
--  4. CONSULTAS ÚTILES PARA EL BACKEND (comentadas)
-- =====================================================

-- Siguiente pregunta de la ronda :ronda (su dificultad = ronda) que no haya salido en la partida :id_partida
-- SELECT p.*
-- FROM Pregunta p
-- WHERE p.dificultad = :ronda
--   AND p.id_pregunta NOT IN (SELECT id_pregunta FROM Partida_pregunta WHERE id_partida = :id_partida)
-- ORDER BY RAND()
-- LIMIT 1;

-- Opciones de una pregunta (sin las eliminadas por el 50:50)
-- SELECT r.id_respuesta, r.texto_respuesta
-- FROM Respuestas_pregunta rp
-- JOIN Respuesta r ON r.id_respuesta = rp.id_respuesta
-- WHERE rp.id_pregunta = :id_pregunta
--   AND rp.id_respuesta NOT IN (
--       SELECT id_respuesta FROM Respuesta_eliminada
--       WHERE id_partida = :id_partida AND id_pregunta = :id_pregunta);

-- 50:50: elegir 2 respuestas incorrectas al azar
-- SELECT rp.id_respuesta
-- FROM Respuestas_pregunta rp
-- JOIN Pregunta p ON p.id_pregunta = rp.id_pregunta
-- WHERE rp.id_pregunta = :id_pregunta
--   AND rp.id_respuesta <> p.id_respuesta_correcta
-- ORDER BY RAND()
-- LIMIT 2;

-- Comodines que aún le quedan a la partida
-- SELECT c.* FROM Comodin c
-- WHERE c.id_comodin NOT IN (SELECT id_comodin FROM Partida_comodin WHERE id_partida = :id_partida);

-- Premio de la ronda acertada
-- SELECT importe FROM Premio WHERE ronda = :ronda;