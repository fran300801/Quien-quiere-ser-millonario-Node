import { response } from 'express';
import kleur from 'kleur';
import EstadisticasService from '../database/EstadisticasService.js';

const service = new EstadisticasService();

/*
Se usa caché en la consulta de lectura del ranking:
    Primero, se busca la respuesta en Redis.
    Si existe en caché, se devuelve directamente.
    Si no, se consulta la base de datos y se guarda en Redis por 60 segundos.
    Cuando una partida termina (userController), se borra la caché para que el próximo GET tire de BD.
*/

const controladorEstadisticas = {

    ranking: async (req, res = response, redisClient) => {
        try {
            if (redisClient.isReady) {
                const cachedRanking = await redisClient.get("ranking");

                if (cachedRanking) {
                    console.log(kleur.green(`🟢 Cache del ranking usado`));
                    return res.status(200).json(JSON.parse(cachedRanking));
                }
            }

            const ranking = await service.getRanking();

            if (ranking.ranking.length > 0) {
                if (redisClient.isReady) {
                    await redisClient.setEx("ranking", 60, JSON.stringify(ranking)); //Guarda en Cache por 60s
                }
                console.log(kleur.blue(`🔵 Ranking obtenido de la BD`));
                res.status(200).json(ranking);
            } else {
                res.status(200).json({ msg: 'No se han encontrado registros' });
            }
        } catch (error) {
            console.error('Error al obtener el ranking:', error);
            res.status(500).json({ msg: 'Error al obtener el ranking' });
        }
    },

    mias: async (req, res = response) => {
        try {
            const estadisticas = await service.getMisEstadisticas(Number(req.uid));
            res.status(200).json(estadisticas);
        } catch (error) {
            console.error('Error al obtener las estadísticas:', error);
            res.status(500).json({ msg: 'Error al obtener las estadísticas' });
        }
    }
};

export default controladorEstadisticas;