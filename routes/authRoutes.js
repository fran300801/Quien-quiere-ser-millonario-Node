import { Router } from 'express';
import { body } from 'express-validator';
import { validarCampos } from '../middlewares/validarCampos.js';
import controladorAuth from '../controllers/authController.js';

export const router = Router();

router.post('/registro',
    [
        body('nombre').trim().notEmpty().withMessage('nombre es obligatorio').isLength({ max: 50 }).withMessage('nombre no puede pasar de 50 caracteres'),
        body('email').isEmail().withMessage('email debe ser un correo electrónico válido'),
        body('password').isLength({ min: 4 }).withMessage('password debe tener al menos 4 caracteres'),
        validarCampos
    ],
    controladorAuth.registro
);

router.post('/login',
    [
        body('email').isEmail().withMessage('email debe ser un correo electrónico válido'),
        body('password').notEmpty().withMessage('password es obligatorio'),
        validarCampos
    ],
    controladorAuth.login
);

router.post('/google', controladorAuth.googleSignin);
