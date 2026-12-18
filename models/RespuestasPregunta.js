import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

// Las 4 opciones posibles de cada pregunta
class RespuestasPregunta extends Model {}
RespuestasPregunta.init({
  id_pregunta: { type: DataTypes.INTEGER, primaryKey: true },
  id_respuesta: { type: DataTypes.INTEGER, primaryKey: true }
}, { sequelize: db, tableName: "respuestas_pregunta", modelName: "RespuestasPregunta", timestamps: false });

export default RespuestasPregunta;
