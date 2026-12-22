import express from 'express';
import cors from 'cors';
import { createClient } from '@redis/client';
import {router as userRoutes} from '../routes/userRoutes.js';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import  typeDefs  from '../typeDefs/typeDefs.js';
import resolvers_private from '../resolvers/resolvers-private.js';
import resolvers_public from '../resolvers/resolvers-public.js';
import { validarJWT_GQL } from '../middlewares/validarJWT.js'; // ajusta el nombre exacto de tu archivo
import { rankingRoutes } from '../routes/rankingRoutes.js';import kleur from 'kleur';
import dotenv from 'dotenv';
import fileUpload from 'express-fileupload';
import os from 'os';
import { router as uploadsRoutes } from '../routes/uploads-routes.js';
dotenv.config();

class Server {

    constructor() {
        this.app = express();
        this.graphQLPublicPath  = '/graphql-public';
        this.graphQLPrivatePath = '/graphql-private';
        this.usuariosPath = '/api';
        this.rankingPath = '/api/ranking';
        this.uploadsPath = '/api/uploads';

        this.redisClient = createClient();
        this.conectarRedis();

        this.middlewares();

        this.routes();

        // Configurar Apollo Server Público (sin autenticación)
        this.serverGraphQLPublic = new ApolloServer({
            typeDefs,
            resolvers: resolvers_public,
            plugins: [
                {
                    async requestDidStart() {
                        return {
                            async willSendResponse({ response, errors }) {
                                if (errors) {
                                    response.body.singleResult.errors = errors.map(err => ({
                                        message: err.message
                                    }));
                                }
                            },
                        };
                    },
                },
            ],
        });

        // Configurar Apollo Server Privado (con autenticación)
        this.serverGraphQLPrivate = new ApolloServer({
            typeDefs,
            resolvers: resolvers_private,
            plugins: [
                {
                    async requestDidStart() {
                        return {
                            async willSendResponse({ response, errors }) {
                                if (errors) {
                                    response.body.singleResult.errors = errors.map(err => ({
                                        message: err.message
                                    }));
                                }
                            },
                        };
                    },
                },
            ]
        });
    }

    async start() {
        
        await this.serverGraphQLPublic.start();
        await this.serverGraphQLPrivate.start();

        console.log("Iniciando servidores Apollo GraphQL...");
        this.applyGraphQLMiddleware();
        this.listen();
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

    applyGraphQLMiddleware() {
        // Ruta publica sin autenticacion
        this.app.use(
            this.graphQLPublicPath,
            express.json(),
            expressMiddleware(this.serverGraphQLPublic, {
                context: async () => ({
                    redisClient: this.redisClient
                })
            })
        );

        // Ruta privada con autenticacion
        // Ruta privada con autenticación
        this.app.use(
            this.graphQLPrivatePath,
            express.json(),
            expressMiddleware(this.serverGraphQLPrivate, {
                context: async ({ req }) => {
                    try {
                        const ctx = await validarJWT_GQL({ req });
                        return {
                            ...ctx,
                            uid: ctx.user.uid,
                            redisClient: this.redisClient
                        };
                    } catch (error) {
                        console.log('Error en autenticación:', error.message);
                        throw new Error('No autorizado');
                    }
                },
            })
        );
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