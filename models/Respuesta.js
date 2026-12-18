import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

class Respuesta extends Model {}
Respuesta.init({
  id_respuesta: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  texto_respuesta: { type: DataTypes.STRING(255), allowNull: false }
}, { sequelize: db, tableName: "respuesta", modelName: "Respuesta", timestamps: false });

export default Respuesta;
