import { response } from 'express';
import PartidaService from '../database/PartidaService.js';

const service = new PartidaService();

const borrarCacheRanking = async (redisClient) => {
    if (redisClient.isReady) {
        await redisClient.del('ranking');
    }
};

const leerIdPartida = (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        res.status(400).json({ msg: 'El id de la partida no es válido.' });
        return null;
    }
    return id;
};

const controladorUser = {

    comenzarPartida: async (req, res = response) => {
        try {
            const partida = await service.comenzarPartida(Number(req.uid));
            res.status(201).json(partida);
        } catch (error) {
            res.status(400).json({ msg: error.message });
        }
    },

    preguntaAleatoria: async (req, res = response) => {
        const id = leerIdPartida(req, res);
        if (id === null) return;
        try {
            const pregunta = await service.obtenerPregunta(id, Number(req.uid));
            res.status(200).json(pregunta);
        } catch (error) {
            res.status(400).json({ msg: error.message });
        }
    },

    enviarRespuesta: async (req, res = response, redisClient) => {
        const id = leerIdPartida(req, res);
        if (id === null) return;

        const id_respuesta = Number(req.body?.id_respuesta);
        if (!Number.isInteger(id_respuesta) || id_respuesta < 1) {
            return res.status(400).json({ msg: 'id_respuesta debe ser un número entero.' });
        }

        try {
            const resultado = await service.responder(id, Number(req.uid), id_respuesta);
            if (resultado.estado === 'ganada' || resultado.estado === 'perdida') {
                await borrarCacheRanking(redisClient);
            }
            res.status(200).json(resultado);
        } catch (error) {
            res.status(400).json({ msg: error.message });
        }
    },

    consultarPuntuacion: async (req, res = response) => {
        const id = leerIdPartida(req, res);
        if (id === null) return;
        try {
            const puntuacion = await service.consultarPuntuacion(id, Number(req.uid));
            res.status(200).json(puntuacion);
        } catch (error) {
            res.status(400).json({ msg: error.message });
        }
    },

    comodines: async (req, res = response) => {
        const id = leerIdPartida(req, res);
        if (id === null) {
            return;
        }
        try {
            const resultado = await service.usarComodin(id, Number(req.uid), req.params.tipo);
            res.status(200).json(resultado);
        } catch (error) {
            res.status(400).json({ msg: error.message });
        }
    },

    finalizarPartida: async (req, res = response, redisClient) => {
        const id = leerIdPartida(req, res);
        if (id === null) {
            return;
        }
        try {
            const resultado = await service.finalizarPartida(id, Number(req.uid));
            await borrarCacheRanking(redisClient);
            res.status(200).json(resultado);
        } catch (error) {
            res.status(400).json({ msg: error.message });
        }
    },
};

export default controladorUser;
