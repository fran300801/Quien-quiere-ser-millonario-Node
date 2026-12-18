import { response, request } from 'express';
import AdminService from '../database/AdminService.js';

const service = new AdminService();

const controladorAdmin = {

    crearPregunta: async (req = request, res = response) => {
        try {
            const { texto_pregunta, categoria, dificultad, respuestas, indice_correcta } = req.body;
            const id_pregunta = await service.crearPreguntaAdmin(texto_pregunta, categoria, dificultad, respuestas, indice_correcta);

            console.log('Pregunta creada');
            return res.status(201).json({ mensaje: 'Pregunta creada', id_pregunta });
        } catch (error) {
            console.error('Error creando pregunta:', error.message);
            return res.status(500).json({ msg: 'Error creando la pregunta.' });
        }
    }

};

export default controladorAdmin;
