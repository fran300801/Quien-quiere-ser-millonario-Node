import { Op } from 'sequelize';
import db from './ConexionSequelize.js';
import {
    Partida, Pregunta, Respuesta, RespuestasPregunta, PartidaPregunta,
    Premio, Comodin, PartidaComodin, RespuestaEliminada
} from '../models/asociaciones.js';

const RONDAS_TOTALES = 5;

// Nombre del comodín en la URL -> nombre en la tabla comodin
const NOMBRES_COMODIN = {
    cincuenta: '50:50',
    publico: 'Consultar al público',
    llamada: 'Llamada',
    segunda: 'Segunda oportunidad'
};

// Comodín del público: rango (min, max) del % de la respuesta correcta según la dificultad.
// Cuanto más fácil, más alto. Con 4 respuestas y, si se usó el 50:50, con 2.
const RANGO_PUBLICO_4 = { 1: [70, 85], 2: [60, 75], 3: [50, 65], 4: [40, 55], 5: [30, 45] };
const RANGO_PUBLICO_2 = { 1: [85, 95], 2: [78, 90], 3: [70, 85], 4: [62, 78], 5: [55, 70] };

const aleatorio = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const mezclar = (lista) => {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
};

// Devuelve el % de la correcta y los de las incorrectas (suman 100).
// La correcta siempre es la más alta; las incorrectas se reparten el resto al azar, siempre por debajo de la correcta.
export const repartirPorcentajes = (dificultad, numIncorrectas) => {
    const rangos = numIncorrectas === 1 ? RANGO_PUBLICO_2 : RANGO_PUBLICO_4;
    const [min, max] = rangos[dificultad];
    const correcta = aleatorio(min, max);
    const resto = 100 - correcta;

    if (numIncorrectas === 1) return { correcta, incorrectas: [resto] };

    let incorrectas = null;
    for (let intento = 0; intento < 50 && !incorrectas; intento++) {
        // Pesos aleatorios (mínimo 0.3 para que ninguna se quede en 0 %)
        const pesos = Array.from({ length: numIncorrectas }, () => Math.random() + 0.3);
        const suma = pesos.reduce((a, b) => a + b, 0);
        const partes = pesos.map(p => Math.floor(resto * p / suma));
        partes[partes.length - 1] += resto - partes.reduce((a, b) => a + b, 0); // ajuste por el redondeo
        if (partes.every(p => p >= 1 && p < correcta)) incorrectas = partes;
    }

    if (!incorrectas) { // por seguridad: reparto casi equitativo
        const base = Math.floor(resto / numIncorrectas);
        incorrectas = Array(numIncorrectas).fill(base);
        incorrectas[0] += resto - base * numIncorrectas;
    }
    return { correcta, incorrectas };
};

class PartidaService {

    // Busca la partida y comprueba que es del usuario
    async getPartida(id_partida, id_user) {
        const partida = await Partida.findByPk(id_partida);
        if (!partida) throw new Error('La partida no existe.');
        if (partida.id_user !== id_user) throw new Error('Esta partida no es tuya.');
        return partida;
    }

    // Igual que la anterior, pero además tiene que seguir en curso
    async getPartidaEnCurso(id_partida, id_user) {
        const partida = await this.getPartida(id_partida, id_user);
        if (partida.estado !== 'en_curso') throw new Error(`La partida ya ha terminado (${partida.estado}).`);
        return partida;
    }

    // Pregunta que ha salido en la partida y todavía no se ha respondido
    async getPreguntaPendiente(id_partida) {
        return await PartidaPregunta.findOne({ where: { id_partida, correcta: null } });
    }

    // Opciones que el jugador todavía puede elegir: ni eliminadas por el 50:50 ni ya falladas
    async getOpcionesDisponibles(pp) {
        const opciones = await RespuestasPregunta.findAll({
            where: { id_pregunta: pp.id_pregunta },
            include: [{ model: Respuesta, as: 'respuesta' }],
            order: [['id_respuesta', 'ASC']]
        });
        const eliminadas = (await RespuestaEliminada.findAll({
            where: { id_partida: pp.id_partida, id_pregunta: pp.id_pregunta }
        })).map(e => e.id_respuesta);

        return opciones
            .filter(o => !eliminadas.includes(o.id_respuesta) && o.id_respuesta !== pp.id_respuesta_fallida)
            .map(o => ({ id_respuesta: o.id_respuesta, texto_respuesta: o.respuesta.texto_respuesta }));
    }

    async formatearPregunta(pregunta, pp) {
        const premio = await Premio.findByPk(pp.ronda);
        return {
            id_pregunta: pregunta.id_pregunta,
            ronda: pp.ronda,
            categoria: pregunta.categoria,
            dificultad: pregunta.dificultad,
            texto_pregunta: pregunta.texto_pregunta,
            premio_si_aciertas: premio.importe,
            respuestas: await this.getOpcionesDisponibles(pp)
        };
    }

    // 1. Comenzar una partida
    async comenzarPartida(id_user) {
        const enCurso = await Partida.findOne({ where: { id_user, estado: 'en_curso' } });
        if (enCurso) throw new Error(`Ya tienes una partida en curso (id_partida ${enCurso.id_partida}).`);

        const partida = await Partida.create({ id_user });
        return {
            id_partida: partida.id_partida,
            ronda_actual: partida.ronda_actual,
            premio_acumulado: partida.premio_acumulado,
            estado: partida.estado
        };
    }

    // 2. Obtener la pregunta de la ronda actual (aleatoria, de la dificultad de la ronda y sin repetir)
    async obtenerPregunta(id_partida, id_user) {
        const partida = await this.getPartidaEnCurso(id_partida, id_user);

        // Si ya tiene una pregunta sin responder se le devuelve la misma
        const pendiente = await this.getPreguntaPendiente(partida.id_partida);
        if (pendiente) {
            const pregunta = await Pregunta.findByPk(pendiente.id_pregunta);
            return await this.formatearPregunta(pregunta, pendiente);
        }

        const usadas = (await PartidaPregunta.findAll({
            where: { id_partida: partida.id_partida },
            attributes: ['id_pregunta']
        })).map(p => p.id_pregunta);

        const where = { dificultad: partida.ronda_actual };
        if (usadas.length > 0) where.id_pregunta = { [Op.notIn]: usadas };

        const pregunta = await Pregunta.findOne({ where, order: db.random() });
        if (!pregunta) throw new Error(`No hay más preguntas de dificultad ${partida.ronda_actual} disponibles.`);

        const pp = await PartidaPregunta.create({
            id_partida: partida.id_partida,
            id_pregunta: pregunta.id_pregunta,
            ronda: partida.ronda_actual
        });

        return await this.formatearPregunta(pregunta, pp);
    }

    // 3. Enviar una respuesta
    async responder(id_partida, id_user, id_respuesta) {
        const partida = await this.getPartidaEnCurso(id_partida, id_user);

        const pp = await this.getPreguntaPendiente(partida.id_partida);
        if (!pp) throw new Error('No tienes ninguna pregunta pendiente. Pide primero la pregunta.');

        const opciones = await this.getOpcionesDisponibles(pp);
        if (!opciones.some(o => o.id_respuesta === id_respuesta)) {
            throw new Error('Esa respuesta no es una opción válida para esta pregunta (o ya no está disponible).');
        }

        const pregunta = await Pregunta.findByPk(pp.id_pregunta);

        // Acierto: sube la ronda y el premio es el importe de la ronda superada
        if (id_respuesta === pregunta.id_respuesta_correcta) {
            const premio = await Premio.findByPk(pp.ronda);
            await pp.update({ id_respuesta_elegida: id_respuesta, correcta: true });

            const ultimaRonda = pp.ronda >= RONDAS_TOTALES;
            await partida.update({
                premio_acumulado: premio.importe,
                ronda_actual: ultimaRonda ? partida.ronda_actual : partida.ronda_actual + 1,
                estado: ultimaRonda ? 'ganada' : 'en_curso',
                fecha_fin: ultimaRonda ? new Date() : null
            });

            return {
                correcta: true,
                estado: partida.estado,
                ronda_actual: partida.ronda_actual,
                premio_acumulado: partida.premio_acumulado,
                msg: ultimaRonda ? '¡Enhorabuena, has ganado el millón!' : 'Respuesta correcta.'
            };
        }

        // Fallo: si activó la segunda oportunidad y es su primer fallo, puede volver a responder
        const segunda = await Comodin.findOne({ where: { nombre: NOMBRES_COMODIN.segunda } });
        const segundaActiva = await PartidaComodin.findOne({
            where: { id_partida: partida.id_partida, id_comodin: segunda.id_comodin, id_pregunta: pp.id_pregunta }
        });

        if (segundaActiva && pp.id_respuesta_fallida === null) {
            await pp.update({ id_respuesta_fallida: id_respuesta });
            return {
                correcta: false,
                segunda_oportunidad: true,
                msg: 'Has fallado, pero te queda un último intento con la segunda oportunidad.',
                respuestas: await this.getOpcionesDisponibles(pp)
            };
        }

        // Fallo definitivo: pierde la partida y el premio
        await pp.update({ id_respuesta_elegida: id_respuesta, correcta: false });
        await partida.update({ estado: 'perdida', premio_acumulado: 0, fecha_fin: new Date() });

        const correcta = await Respuesta.findByPk(pregunta.id_respuesta_correcta);
        return {
            correcta: false,
            estado: partida.estado,
            premio_acumulado: partida.premio_acumulado,
            respuesta_correcta: {
                id_respuesta: correcta.id_respuesta,
                texto_respuesta: correcta.texto_respuesta
            },
            msg: 'Respuesta incorrecta. Has perdido la partida.'
        };
    }

    // 4. Consultar la puntuación (también de partidas ya terminadas)
    async consultarPuntuacion(id_partida, id_user) {
        const partida = await this.getPartida(id_partida, id_user);

        const aciertos = await PartidaPregunta.count({
            where: { id_partida: partida.id_partida, correcta: true }
        });
        const usados = await PartidaComodin.findAll({
            where: { id_partida: partida.id_partida },
            include: [{ model: Comodin, as: 'comodin' }]
        });

        const resultado = {
            id_partida: partida.id_partida,
            estado: partida.estado,
            ronda_actual: partida.ronda_actual,
            aciertos,
            premio_acumulado: partida.premio_acumulado,
            comodines_usados: usados.map(u => u.comodin.nombre)
        };

        if (partida.estado === 'en_curso') {
            const siguiente = await Premio.findByPk(partida.ronda_actual);
            resultado.premio_si_aciertas = siguiente.importe;
        }
        return resultado;
    }

    // 5. Utilizar un comodín sobre la pregunta pendiente
    async usarComodin(id_partida, id_user, tipo) {
        const nombre = NOMBRES_COMODIN[tipo];
        if (!nombre) throw new Error('Comodín no válido. Usa: cincuenta, publico, llamada o segunda.');
        if (tipo === 'llamada') throw new Error('El comodín de la llamada todavía no está implementado.');

        const partida = await this.getPartidaEnCurso(id_partida, id_user);

        const pp = await this.getPreguntaPendiente(partida.id_partida);
        if (!pp) throw new Error('Los comodines se usan sobre una pregunta pendiente. Pide primero la pregunta.');

        const comodin = await Comodin.findOne({ where: { nombre } });
        if (!comodin) throw new Error('El comodín no existe en la base de datos.');

        const usado = await PartidaComodin.findOne({
            where: { id_partida: partida.id_partida, id_comodin: comodin.id_comodin }
        });
        if (usado) throw new Error('Ya has usado ese comodín en esta partida.');

        if (tipo !== 'segunda' && pp.id_respuesta_fallida !== null) {
            throw new Error('Ya has fallado esta pregunta: solo te queda responder.');
        }

        const pregunta = await Pregunta.findByPk(pp.id_pregunta);
        const opciones = await this.getOpcionesDisponibles(pp);
        const incorrectas = opciones.filter(o => o.id_respuesta !== pregunta.id_respuesta_correcta);

        await PartidaComodin.create({
            id_partida: partida.id_partida,
            id_comodin: comodin.id_comodin,
            id_pregunta: pp.id_pregunta
        });

        // 50:50: se eliminan 2 respuestas incorrectas al azar
        if (tipo === 'cincuenta') {
            const quitar = mezclar(incorrectas).slice(0, 2);
            await RespuestaEliminada.bulkCreate(quitar.map(q => ({
                id_partida: partida.id_partida,
                id_pregunta: pp.id_pregunta,
                id_respuesta: q.id_respuesta
            })));

            return {
                comodin: nombre,
                respuestas: opciones.filter(o => !quitar.includes(o))
            };
        }

        // Público: porcentajes aleatorios, la correcta siempre la más alta
        if (tipo === 'publico') {
            const { correcta, incorrectas: porcentajes } = repartirPorcentajes(pregunta.dificultad, incorrectas.length);
            const porId = new Map(incorrectas.map((o, i) => [o.id_respuesta, porcentajes[i]]));

            return {
                comodin: nombre,
                votos: opciones.map(o => ({
                    id_respuesta: o.id_respuesta,
                    texto_respuesta: o.texto_respuesta,
                    porcentaje: o.id_respuesta === pregunta.id_respuesta_correcta ? correcta : porId.get(o.id_respuesta)
                }))
            };
        }

        // Segunda oportunidad: queda activada para esta pregunta
        return {
            comodin: nombre,
            msg: 'Segunda oportunidad activada: si fallas esta pregunta podrás responder una vez más.'
        };
    }

    // 6. Finalizar la partida = plantarse. Solo entre pregunta y pregunta; el jugador se queda el premio.
    async finalizarPartida(id_partida, id_user) {
        const partida = await this.getPartidaEnCurso(id_partida, id_user);

        const pendiente = await this.getPreguntaPendiente(partida.id_partida);
        if (pendiente) {
            throw new Error('Tienes una pregunta pendiente: respóndela. Solo puedes plantarte antes de pedir la siguiente.');
        }

        await partida.update({ estado: 'plantada', fecha_fin: new Date() });
        return {
            estado: partida.estado,
            premio_acumulado: partida.premio_acumulado,
            msg: `Te has plantado con ${partida.premio_acumulado} €.`
        };
    }
}

export default PartidaService;
