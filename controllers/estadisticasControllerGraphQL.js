import EstadisticasService from '../database/EstadisticasService.js';

const service = new EstadisticasService();

export const rankingGet = async (redisClient) => {
    try {
        if (redisClient && redisClient.isReady) {
            const cachedRanking = await redisClient.get("ranking");

            if (cachedRanking) {
                console.log('Cache del ranking usado');
                return JSON.parse(cachedRanking);
            }
        }

        const ranking = await service.getRanking();

        if (ranking && ranking.ranking && ranking.ranking.length > 0) {
            if (redisClient && redisClient.isReady) {
                await redisClient.setEx("ranking", 60, JSON.stringify(ranking));
            }
            console.log('Ranking obtenido de la BD');
            return ranking;
        } else {
            console.log('No hay registros!');
            return null;
        }
    } catch (error) {
        throw new Error('Error al obtener el ranking!', error);
    }
};

export const miasGet = async (uid) => {
    try {
        const uidNum = parseInt(uid);
        const estadisticas = await service.getMisEstadisticas(uidNum);

        if (estadisticas) {
            console.log(estadisticas);
            console.log('Listado correcto!');
            return estadisticas;
        } else {
            console.log('No hay registros!');
            return null;
        }
    } catch (error) {
        throw new Error('Error al obtener las estadisticas!', error);
    }
};