import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

class PartidaPregunta extends Model {}
PartidaPregunta.init({
  id_partida: { type: DataTypes.INTEGER, primaryKey: true },
  id_pregunta: { type: DataTypes.INTEGER, primaryKey: true },
  ronda: { type: DataTypes.INTEGER, allowNull: false },
  id_respuesta_fallida: { type: DataTypes.INTEGER, allowNull: true }, // primer intento fallido (segunda oportunidad)
  id_respuesta_elegida: { type: DataTypes.INTEGER, allowNull: true }, // respuesta definitiva
  correcta: { type: DataTypes.BOOLEAN, allowNull: true }              // null mientras no se ha respondido
}, { sequelize: db, tableName: "partida_pregunta", modelName: "PartidaPregunta", timestamps: false });

export default PartidaPregunta;
