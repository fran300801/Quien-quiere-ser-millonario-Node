import { Op, fn, col, literal } from 'sequelize';
import { Partida, PartidaPregunta, Pregunta, User } from '../models/asociaciones.js';

const TAMANO_RANKING = 10;

class EstadisticasService {

    async getRanking() {
        const filas = await Partida.findAll({
            attributes: [
                'id_user',
                [fn('SUM', col('premio_acumulado')), 'premio_total'],
                [fn('COUNT', col('id_partida')), 'partidas'],
                [fn('SUM', literal("CASE WHEN estado = 'ganada' THEN 1 ELSE 0 END")), 'ganadas']
            ],
            where: { estado: { [Op.ne]: 'en_curso' } },
            include: [{ model: User, as: 'user', attributes: ['nombre'] }],
            group: ['Partida.id_user', 'user.id_user'],
            order: [[literal('premio_total'), 'DESC']],
            limit: TAMANO_RANKING,
            raw: true,
            nest: true
        });

        const premios_totales = await Partida.sum('premio_acumulado', {
            where: { estado: { [Op.ne]: 'en_curso' } }
        });

        return {
            premios_totales_de_todos: premios_totales || 0,
            ranking: filas.map((f, i) => ({
                posicion: i + 1,
                nombre: f.user.nombre,
                premio_total: Number(f.premio_total),
                partidas: Number(f.partidas),
                ganadas: Number(f.ganadas)
            }))
        };
    }

    async getMisEstadisticas(id_user) {
        const partidas = await Partida.findAll({ where: { id_user } });
        const terminadas = partidas.filter(p => p.estado !== 'en_curso');

        const deEsteUsuario = [{ model: Partida, as: 'partida', where: { id_user }, attributes: [] }];
        const aciertos = await PartidaPregunta.count({ where: { correcta: true }, include: deEsteUsuario });
        const fallos = await PartidaPregunta.count({ where: { correcta: false }, include: deEsteUsuario });
        const respondidas = aciertos + fallos;

        const falladas = await PartidaPregunta.findAll({
            where: { correcta: false },
            include: [
                { model: Partida, as: 'partida', where: { id_user }, attributes: [] },
                { model: Pregunta, as: 'pregunta', attributes: ['texto_pregunta', 'categoria'] }
            ],
            order: [['id_partida', 'DESC']],
            limit: 20
        });

        return {
            partidas_jugadas: terminadas.length,
            ganadas: terminadas.filter(p => p.estado === 'ganada').length,
            plantadas: terminadas.filter(p => p.estado === 'plantada').length,
            perdidas: terminadas.filter(p => p.estado === 'perdida').length,
            premio_total: terminadas.reduce((suma, p) => suma + p.premio_acumulado, 0),
            mejor_premio: terminadas.reduce((max, p) => Math.max(max, p.premio_acumulado), 0),
            preguntas_respondidas: respondidas,
            aciertos,
            porcentaje_acierto: respondidas > 0 ? Math.round(aciertos / respondidas * 1000) / 10 : 0,
            preguntas_falladas: falladas.map(f => ({
                texto_pregunta: f.pregunta.texto_pregunta,
                categoria: f.pregunta.categoria,
                ronda: f.ronda
            }))
        };
    }
}

export default EstadisticasService;
