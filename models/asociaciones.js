import User from "./User.js";
import Respuesta from "./Respuesta.js";
import Pregunta from "./Pregunta.js";
import RespuestasPregunta from "./RespuestasPregunta.js";
import Premio from "./Premio.js";
import Comodin from "./Comodin.js";
import Partida from "./Partida.js";
import PartidaPregunta from "./PartidaPregunta.js";
import PartidaComodin from "./PartidaComodin.js";
import RespuestaEliminada from "./RespuestaEliminada.js";

// Usuario - Partida
User.hasMany(Partida, { as: "partidas", foreignKey: "id_user" });
Partida.belongsTo(User, { as: "user", foreignKey: "id_user" });

// Pregunta - Respuesta correcta
Pregunta.belongsTo(Respuesta, { as: "respuestaCorrecta", foreignKey: "id_respuesta_correcta" });

// Pregunta - sus 4 opciones
Pregunta.hasMany(RespuestasPregunta, { as: "opciones", foreignKey: "id_pregunta" });
RespuestasPregunta.belongsTo(Pregunta, { as: "pregunta", foreignKey: "id_pregunta" });
RespuestasPregunta.belongsTo(Respuesta, { as: "respuesta", foreignKey: "id_respuesta" });

// Partida - preguntas que han salido
Partida.hasMany(PartidaPregunta, { as: "preguntas", foreignKey: "id_partida" });
PartidaPregunta.belongsTo(Partida, { as: "partida", foreignKey: "id_partida" });
PartidaPregunta.belongsTo(Pregunta, { as: "pregunta", foreignKey: "id_pregunta" });

// Partida - comodines usados
Partida.hasMany(PartidaComodin, { as: "comodinesUsados", foreignKey: "id_partida" });
PartidaComodin.belongsTo(Partida, { as: "partida", foreignKey: "id_partida" });
PartidaComodin.belongsTo(Comodin, { as: "comodin", foreignKey: "id_comodin" });

// Partida - respuestas eliminadas por el 50:50
Partida.hasMany(RespuestaEliminada, { as: "respuestasEliminadas", foreignKey: "id_partida" });

export { User, Respuesta, Pregunta, RespuestasPregunta, Premio, Comodin, Partida, PartidaPregunta, PartidaComodin, RespuestaEliminada };
