import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

// Respuestas que quitó el comodín 50:50 en una pregunta de una partida
class RespuestaEliminada extends Model {}
RespuestaEliminada.init({
  id_partida: { type: DataTypes.INTEGER, primaryKey: true },
  id_pregunta: { type: DataTypes.INTEGER, primaryKey: true },
  id_respuesta: { type: DataTypes.INTEGER, primaryKey: true }
}, { sequelize: db, tableName: "respuesta_eliminada", modelName: "RespuestaEliminada", timestamps: false });

export default RespuestaEliminada;
