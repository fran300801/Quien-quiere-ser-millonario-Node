import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

class Partida extends Model {}
Partida.init({
  id_partida: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_user: { type: DataTypes.INTEGER, allowNull: false },
  fecha_inicio: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  fecha_fin: { type: DataTypes.DATE, allowNull: true },
  ronda_actual: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  // Importe de la última ronda superada; si falla pasa a 0
  premio_acumulado: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  estado: {
    type: DataTypes.ENUM("en_curso", "plantada", "ganada", "perdida"),
    allowNull: false,
    defaultValue: "en_curso"
  }
}, { sequelize: db, tableName: "partida", modelName: "Partida", timestamps: false });

export default Partida;
