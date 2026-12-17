import { Router } from 'express';
import { body } from 'express-validator';
import { validarCampos } from '../middlewares/validarCampos.js';
import { validarJWT } from '../middlewares/validarJWT.js';
import { esAdmin, esJugador } from '../middlewares/validarRoles.js';
import controladorUser from '../controllers/userController.js';
import controladorAdmin from '../controllers/adminController.js';
import controladorAuth from '../controllers/authController.js';


export const router = Router();
    
router.post('/preguntas',
    [
        body('texto_pregunta').trim().notEmpty().withMessage('texto_pregunta es obligatorio').isLength({ max: 255 }).withMessage('texto_pregunta no puede pasar de 255 caracteres'),
        body('categoria').trim().notEmpty().withMessage('categoria es obligatoria').isLength({ max: 50 }).withMessage('categoria no puede pasar de 50 caracteres'),
        body('dificultad').isInt({ min: 1, max: 5 }).withMessage('dificultad debe ser un número entre 1 y 5').toInt(),
        body('respuestas').isArray({ min: 4, max: 4 }).withMessage('respuestas debe ser un array de 4 textos'),
        body('respuestas.*').trim().notEmpty().withMessage('las respuestas no pueden estar vacías').isLength({ max: 255 }).withMessage('cada respuesta puede tener como máximo 255 caracteres'),
        body('indice_correcta').isInt({ min: 0, max: 3 }).withMessage('indice_correcta debe ser un número entre 0 y 3').toInt(),
        validarCampos
    ],
    validarJWT,
    esAdmin,
    validarCampos,
    controladorAdmin.crearPregunta
);


router.post('/registro',
    [
        body('nombre').trim().notEmpty().withMessage('nombre es obligatorio').isLength({ max: 50 }).withMessage('nombre no puede pasar de 50 caracteres'),
        body('email').isEmail().withMessage('email debe ser un correo electrónico válido'),
        body('password').isLength({ min: 4 }).withMessage('password debe tener al menos 4 caracteres'),
        body('rol').isIn(['true', 'false']).withMessage('rol debe ser true o false, con o sin comillas')
    ],
    validarCampos,
    controladorAuth.registro
);

router.post('/login',
    [
        body('email').isEmail().withMessage('email debe ser un correo electrónico válido'),
        body('password').notEmpty().withMessage('password es obligatorio')
    ],
    validarCampos,
    controladorAuth.login
);

// router.post('/partidas', 
//     [
        
        
        
//     ],
// controladorUser.comenzarPartida);

router.get('/partidas/:id/pregunta', controladorUser.preguntaAleatoria);

router.post('/partidas/:id/respuesta', controladorUser.enviarRespuesta);

router.post('/partidas/:id/comodines/:tipo', controladorUser.comodines);

router.get('/partidas/:id/puntuacion', controladorUser.consultarPuntuacion);

router.post('/partidas/:id/finalizar', controladorUser.finalizarPartida);
