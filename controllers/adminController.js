import { response, request } from 'express';
import AdminService from '../database/AdminService.js';

const conx = new AdminService();

const controladorAdmin = {
    
   crearPregunta: (req = request, res = response) => {

        conx.crearPreguntaAdmin(
            req.body.texto_pregunta,
            req.body.categoria,
            req.body.dificultad,
            req.body.respuestas,
            req.body.indice_correcta
        )
        .then(msg => {
            console.log('Pregunta creada');
            res.status(201).json({ mensaje: 'Pregunta creada', id_pregunta: msg });
        })
        .catch(err => {
            console.log('Error creando pregunta');
            res.status(500).json(err);
        });
    }

};

export default controladorAdmin;