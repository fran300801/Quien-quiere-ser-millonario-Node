import db from './ConexionSequelize.js';
import { Respuesta, Pregunta, RespuestasPregunta } from '../models/asociaciones.js';

class AdminService {

    // Crea la pregunta, sus 4 respuestas y las relaciona. Todo en una transacción: o se guarda todo o nada.
    async crearPreguntaAdmin(texto_pregunta, categoria, dificultad, respuestas, indice_correcta) {
        return await db.transaction(async (t) => {
            const ids = [];
            for (const texto_respuesta of respuestas) {
                const r = await Respuesta.create({ texto_respuesta }, { transaction: t });
                ids.push(r.id_respuesta);
            }

            const pregunta = await Pregunta.create({
                texto_pregunta,
                categoria,
                dificultad,
                id_respuesta_correcta: ids[indice_correcta]
            }, { transaction: t });

            await RespuestasPregunta.bulkCreate(
                ids.map(id_respuesta => ({ id_pregunta: pregunta.id_pregunta, id_respuesta })),
                { transaction: t }
            );

            return pregunta.id_pregunta;
        });
    }
}

export default AdminService;
