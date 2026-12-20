import { Router } from 'express';
import { validarJWT } from '../middlewares/validarJWT.js';
import { validarArchivoSubir } from '../middlewares/validarArchivo.js';
import { cargarArchivo } from '../controllers/uploads-controller.js';

export const router = Router();

// POST /api/uploads  (form-data, campo "archivo") - requiere estar logueado (x-token)
router.post('/', [validarJWT, validarArchivoSubir], cargarArchivo);
