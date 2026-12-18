import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

class Pregunta extends Model {}
Pregunta.init({
  id_pregunta: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  texto_pregunta: { type: DataTypes.STRING(255), allowNull: false },
  id_respuesta_correcta: { type: DataTypes.INTEGER, allowNull: false },
  categoria: { type: DataTypes.STRING(50), allowNull: false },
  dificultad: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } }
}, { sequelize: db, tableName: "pregunta", modelName: "Pregunta", timestamps: false });

export default Pregunta;
