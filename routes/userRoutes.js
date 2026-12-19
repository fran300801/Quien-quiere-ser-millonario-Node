import { Router } from 'express';
import { body } from 'express-validator';
import { validarCampos } from '../middlewares/validarCampos.js';
import { validarJWT } from '../middlewares/validarJWT.js';
import { esAdmin, esJugador } from '../middlewares/validarRoles.js';
import controladorUser from '../controllers/userController.js';
import controladorAdmin from '../controllers/adminController.js';
import { router as authRoutes } from './authRoutes.js';

export const router = Router();


router.use('/auth', authRoutes);


//ÚNICA RUTA DEL ADMIN
router.post('/preguntas',
    [
        body('texto_pregunta').trim().notEmpty().withMessage('texto_pregunta es obligatorio').isLength({ max: 255 }).withMessage('texto_pregunta no puede pasar de 255 caracteres'),
        body('categoria').trim().notEmpty().withMessage('categoria es obligatoria').isLength({ max: 50 }).withMessage('categoria no puede pasar de 50 caracteres'),
        body('dificultad').isInt({ min: 1, max: 5 }).withMessage('dificultad debe ser un número entre 1 y 5').toInt(),
        body('respuestas').isArray({ min: 4, max: 4 }).withMessage('respuestas debe ser un array de 4 textos'),
        body('respuestas.*').trim().notEmpty().withMessage('las respuestas no pueden estar vacías').isLength({ max: 255 }).withMessage('cada respuesta puede tener como máximo 255 caracteres'),
        body('indice_correcta').isInt({ min: 0, max: 3 }).withMessage('indice_correcta debe ser un número entre 0 y 3').toInt()
    ],
    validarJWT,
    esAdmin,
    validarCampos,
    controladorAdmin.crearPregunta
);


router.post('/partidas', validarJWT, esJugador, controladorUser.comenzarPartida);
router.get('/partidas/:id/pregunta', validarJWT, esJugador, controladorUser.preguntaAleatoria);
router.post('/partidas/:id/respuesta', validarJWT, esJugador, controladorUser.enviarRespuesta);
router.post('/partidas/:id/comodines/:tipo', validarJWT, esJugador, controladorUser.comodines);
router.get('/partidas/:id/puntuacion', validarJWT, esJugador, controladorUser.consultarPuntuacion);
router.post('/partidas/:id/finalizar', validarJWT, esJugador, controladorUser.finalizarPartida);
