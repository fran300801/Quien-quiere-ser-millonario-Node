import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

class PartidaComodin extends Model {}
PartidaComodin.init({
  id_partida: { type: DataTypes.INTEGER, primaryKey: true },
  id_comodin: { type: DataTypes.INTEGER, primaryKey: true },
  id_pregunta: { type: DataTypes.INTEGER, allowNull: false } // pregunta en la que se usó
}, { sequelize: db, tableName: "partida_comodin", modelName: "PartidaComodin", timestamps: false });

export default PartidaComodin;
