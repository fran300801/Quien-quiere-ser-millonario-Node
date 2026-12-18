import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

class Premio extends Model {}
Premio.init({
  ronda: { type: DataTypes.INTEGER, primaryKey: true },
  importe: { type: DataTypes.INTEGER, allowNull: false }
}, { sequelize: db, tableName: "premio", modelName: "Premio", timestamps: false });

export default Premio;
