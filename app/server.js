import express from 'express';
import cors from 'cors';
import {router as userRoutes} from '../routes/userRoutes.js';
import kleur from 'kleur';
import dotenv from 'dotenv';
dotenv.config();

class Server {

    constructor() {
        this.app = express();
        this.usuariosPath = '/api';

        this.middlewares();

        this.routes();
        
    }

    middlewares() {
        this.app.use(cors());

        this.app.use(express.json());

        this.app.use(express.static('cliente'));
    }
    
    routes(){
            this.app.use(this.usuariosPath, userRoutes);
    }

    listen() {
        this.app.listen(process.env.PORT, () => {
            console.log(kleur.green().bold(`🟢 Servidor escuchando en: ${process.env.PORT}`));
        })
    }
}


export {Server};