import mysql from 'mysql2';
import kleur from 'kleur';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
dotenv.config();

class Conexion {

    constructor() {
        this.config = {
            host: process.env.DB_URL,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_DATABASE,
            port: process.env.DB_PORT
        };

        try{
            this.pool = mysql.createPool(this.config)
            //Probamos la conexión.
            this.pool.getConnection((err, connection) => {
            if (err) {
                console.error(kleur.red().bold('❌ Error en la conexión de la bd: '), err);
            } else {
                console.log(kleur.blue().bold('🔵 Conexión con la BD establecida con éxito'));
                connection.release();
            }});
        } catch(error) {
            console.log(kleur.blue().bold('❌ Error en la conexión de la bd: '), error)
        }
        

        //Cierra el pool al recibir SIGINT
        process.on('SIGINT', () => {
            this.pool.end((error) => {
                if (error) {
                    console.error(kleur.red().bold('Error al cerrar el pool:', error));
                    process.exit(1);
                }
                console.log(kleur.cyan().bold('✅ Conexiones con la BD cerradas correctamente.'));
                process.exit(0);
            });
        });
    }

    query = (sql, values) => {
        return new Promise((resolve, reject) => {
            this.pool.query(sql, values, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    registrarUsuario = async (nombre, email, pass, rol) => {
        let resultado = 0;

        const saltRounds = 10;
        const passHash = await bcrypt.hash(pass, saltRounds);

        try {
            resultado = await this.query(
                'INSERT INTO user (nombre, email, pass, rol) VALUES (?,?,?,?)',
                [nombre, email, passHash, rol === true || rol === 'true' ? 1 : 0]
            );
        } catch (error) {
            throw error;
        }
        return resultado;
    }

    getUsuarioPorEmail = async (email) => {
        let resultado = [];
        try {
            resultado = await this.query('SELECT * FROM user WHERE email = ?', [email]);
        } catch (error) {
            throw error;
        }
        return resultado;
    }

    getRespuestas = async(id_pregunta, id_partida) => {
        let resultado = [];
        try {
            resultado = await this.query('SELECT r.id_respuesta, r.texto_respuesta FROM Respuestas_pregunta rp JOIN Respuesta r ON r.id_respuesta = rp.id_respuesta WHERE rp.id_pregunta = ? AND rp.id_respuesta NOT IN (SELECT id_respuesta FROM Respuesta_eliminada WHERE id_partida = ? AND id_pregunta = ?)', [id_pregunta, id_partida, id_pregunta]);        
        } catch(error) {
            throw error;
        }
        return resultado;
    }

    getPregunta = async(id_pregunta) => {
        let resultado = [];
        try {
            resultado = await this.query('SELECT texto_pregunta FROM Pregunta WHERE id_pregunta = ?', [id_pregunta]);
        } catch(error) {
            throw error;
        }
        return resultado;
    }

    getSiguientePregunta = async(id_partida, ronda) => {
        let resultado = [];
        try {
            resultado = await this.query('SELECT p.* FROM Pregunta p WHERE p.dificultad = ? AND p.id_pregunta NOT IN (SELECT id_pregunta FROM Partida_pregunta WHERE id_partida = ?) ORDER BY RAND() LIMIT 1', [ronda, id_partida]);
        } catch(error) {
            throw error;
        }
        return resultado;
    }

    guardarPreguntaPartida = async(id_partida, id_pregunta, ronda) => {
        let resultado = [];
        try {
            resultado = await this.query('INSERT INTO Partida_pregunta (id_partida, id_pregunta, ronda) VALUES (?, ?, ?)', [id_partida, id_pregunta, ronda]);
        } catch(error) {
            throw error;
        }
        return resultado;
    }

    getPremioRonda = async(ronda) => {
        let resultado = [];
        try {
            resultado = await this.query('SELECT importe FROM Premio WHERE ronda = ?', [ronda]);
        } catch(error) {
            throw error;
        }
        return resultado;
    }

    getPremioAcumulado = async(id_partida) => {
        let resultado = [];
        try {
            resultado = await this.query('SELECT premio_acumulado FROM Partida WHERE id_partida = ?', [id_partida]);
        } catch(error) {
            throw error;
        }
        return resultado;
    }

    getRespuestasEliminar5050 = async(id_pregunta) => {
        let resultado = [];
        try {
            resultado = await this.query('SELECT rp.id_respuesta FROM Respuestas_pregunta rp JOIN Pregunta p ON p.id_pregunta = rp.id_pregunta WHERE rp.id_pregunta = ? AND rp.id_respuesta <> p.id_respuesta_correcta ORDER BY RAND() LIMIT 2', [id_pregunta]);
        } catch(error) {
            throw error;
        }
        return resultado;
    }

    guardarRespuestasEliminadas = async(id_partida, id_pregunta, respuestas) => {
        let resultado = [];
        try {
            for (const respuesta of respuestas) {
                resultado = await this.query('INSERT INTO Respuesta_eliminada (id_partida, id_pregunta, id_respuesta) VALUES (?, ?, ?)', [id_partida, id_pregunta, respuesta.id_respuesta]);
            }
        } catch(error) {
            throw error;
        }
        return resultado;
    }

    

}

const conx = new Conexion();

export { Conexion, conx };