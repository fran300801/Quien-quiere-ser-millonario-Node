import { Router } from 'express';
export const router = Router();

import {login} from '../controllers/authController.js';

router.post('/api/login', login);
