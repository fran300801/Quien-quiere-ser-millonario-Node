import express from 'express';
import cors from 'cors';
import { createClient } from '@redis/client';
import {router as userRoutes} from '../routes/userRoutes.js';
import { rankingRoutes } from '../routes/rankingRoutes.js';import kleur from 'kleur';
import dotenv from 'dotenv';
import fileUpload from 'express-fileupload';
import os from 'os';
import { router as uploadsRoutes } from '../routes/uploads-routes.js';
dotenv.config();

class Server {

    constructor() {
        this.app = express();
        this.usuariosPath = '/api';
        this.rankingPath = '/api/ranking';
        this.uploadsPath = '/api/uploads';

        this.redisClient = createClient();
        this.conectarRedis();

        this.middlewares();

        this.routes();
        
    }

    middlewares() {
        this.app.use((req, res, next) => {
            res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
            res.setHeader('Cross-Origin-Embedder-Policy', 'unsafe-none');
            next();
        });

        this.app.use(fileUpload({
            useTempFiles: true,
            tempFileDir: os.tmpdir(),
            createParentPath: true,
            limits: { fileSize: 2 * 1024 * 1024 },
            abortOnLimit: true,
            responseOnLimit: 'La imagen no puede superar los 2 MB.'
        }));

        this.app.use(cors());

        this.app.use(express.json());

        this.app.use(express.static('public'));
    }
    
    routes(){
            this.app.use(this.uploadsPath, uploadsRoutes);
            this.app.use(this.usuariosPath, userRoutes);
            this.app.use(this.usuariosPath, rankingRoutes(this.redisClient));
    }

    listen() {
        this.app.listen(process.env.PORT, () => {
            console.log(kleur.green().bold(`🟢 Servidor escuchando en: ${process.env.PORT}`));
        })
    }

    async conectarRedis() {
        this.redisClient = createClient();
        this.redisClient.on('error', (err) => console.log('Redis Client Error', err));
        await this.redisClient.connect();
        console.log(kleur.yellow(`🌎 Conectado a Redis`));
    }
}


export {Server};