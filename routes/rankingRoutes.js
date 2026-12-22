import { Router } from 'express';
import { validarJWT } from '../middlewares/validarJWT.js';
import { esJugador } from '../middlewares/validarRoles.js';
import controladorEstadisticas from '../controllers/estadisticasController.js';
import controladorUser from '../controllers/userController.js';

export const router = Router();

export const rankingRoutes = (redisClient) => {
    router.get('/ranking', validarJWT, (req, res) => controladorEstadisticas.ranking(req, res, redisClient));
    router.get('/estadisticas/mias', validarJWT, esJugador, controladorEstadisticas.mias);
    router.post('/partidas/:id/respuesta', validarJWT, esJugador, (req, res) => controladorUser.enviarRespuesta(req, res, redisClient));
    router.post('/partidas/:id/finalizar', validarJWT, esJugador, (req, res) => controladorUser.finalizarPartida(req, res, redisClient));
    return router;
};