import { response, request } from 'express';
import {conx} from '../database/Conexion.js';

const controladorUser = {

    comenzarPartida: (req = request, res = response) => {

        conx.comenzarPartida(req.body.id_user)
            .then(msg => {
                console.log('Partida iniciada');
                res.status(201).json(msg);
            })
            .catch(err => {
                console.log('Error al iniciar partida');
                res.status(500).json(err);
            });
    },

    preguntaAleatoria: (req, res = response) => {

        conx.obtenerPregunta(req.params.id)
            .then(msg => {
                console.log('Pregunta obtenida');
                res.status(200).json(msg);
            })
            .catch(err => {
                console.log('Error obteniendo pregunta');
                res.status(500).json(err);
            });
    },

    enviarRespuesta: (req = request, res = response) => {

        conx.responderPregunta(
            req.params.id,
            req.body.id_pregunta,
            req.body.id_respuesta
        )
        .then(msg => {
            console.log('Respuesta procesada');
            res.status(200).json(msg);
        })
        .catch(err => {
            console.log('Error respondiendo pregunta');
            res.status(500).json(err);
        });
    },

    consultarPuntuacion: (req, res = response) => {

        conx.consultarPuntuacion(req.params.id)
            .then(msg => {
                console.log('Puntuación obtenida');
                res.status(200).json(msg);
            })
            .catch(err => {
                console.log('Error obteniendo puntuación');
                res.status(500).json(err);
            });
    },

    comodines: (req, res = response) => {

        conx.usarComodin(
            req.params.id,
            req.params.tipo,
            req.body.id_pregunta
        )
        .then(msg => {
            console.log('Comodín utilizado');
            res.status(200).json(msg);
        })
        .catch(err => {
            console.log('Error usando comodín');
            res.status(500).json(err);
        });
    },

    finalizarPartida: (req, res = response) => {

        conx.finalizarPartida(req.params.id)
            .then(msg => {
                console.log('Partida finalizada');
                res.status(200).json(msg);
            })
            .catch(err => {
                console.log('Error finalizando partida');
                res.status(500).json(err);
            });
    },

};

export default controladorUser;
export { conx };