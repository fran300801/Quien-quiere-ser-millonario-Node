import { Op } from 'sequelize';
import { Partida, PartidaPregunta, Pregunta, User } from '../models/asociaciones.js';

class EstadisticasService {

    async getRanking() {
        const partidas = await Partida.findAll({
            where: { estado: { [Op.ne]: 'en_curso' } },
            include: [{ model: User, as: 'user', attributes: ['nombre'] }]
        });

        const porUsuario = {};
        let premios_totales_de_todos = 0;

        for (const p of partidas) {
            if (!porUsuario[p.id_user]) {
                porUsuario[p.id_user] = { nombre: p.user.nombre, premio_total: 0, partidas: 0, ganadas: 0 };
            }
            porUsuario[p.id_user].premio_total += p.premio_acumulado;
            porUsuario[p.id_user].partidas += 1;
            if (p.estado === 'ganada') {
                porUsuario[p.id_user].ganadas += 1;
            }

            premios_totales_de_todos += p.premio_acumulado;
        }

        // Se ordenan de mayor a menor premio y se quedan los 10 primeros
        const ranking = Object.values(porUsuario).sort((a, b) => b.premio_total - a.premio_total).slice(0, 10).map((u, i) => ({ posicion: i + 1, ...u }));
        return { premios_totales_de_todos, ranking };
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