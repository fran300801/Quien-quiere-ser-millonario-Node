import { response } from 'express';

// Pendiente de implementar en el paso 2 (partidas y comodines con Sequelize).
const noImplementado = (req, res = response) => {
    return res.status(501).json({ msg: 'Todavía no implementado.' });
};

const controladorUser = {
    comenzarPartida: noImplementado,
    preguntaAleatoria: noImplementado,
    enviarRespuesta: noImplementado,
    consultarPuntuacion: noImplementado,
    comodines: noImplementado,
    finalizarPartida: noImplementado,
};

export default controladorUser;
