import { conx } from './Conexion.js';

class AdminService {

    crearPreguntaAdmin = async (texto_pregunta, categoria, dificultad, respuestas, indice_correcta) => {
        const r = await conx.query(
            'INSERT INTO Respuesta (texto_respuesta) VALUES ?',
            [respuestas.map(texto => [texto])]
        );

        const ids = respuestas.map((_, i) => r.insertId + i);

        const p = await conx.query(
            'INSERT INTO Pregunta (texto_pregunta, id_respuesta_correcta, categoria, dificultad) VALUES (?, ?, ?, ?)',
            [texto_pregunta, ids[indice_correcta], categoria, dificultad]
        );

        await conx.query(
            'INSERT INTO Respuestas_pregunta (id_pregunta, id_respuesta) VALUES ?',
            [ids.map(id => [p.insertId, id])]
        );

        return p.insertId;
    }

}

export default AdminService;