import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

class Comodin extends Model {}
Comodin.init({
  id_comodin: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  descripcion: { type: DataTypes.STRING(255), allowNull: false }
}, { sequelize: db, tableName: "comodin", modelName: "Comodin", timestamps: false });

export default Comodin;
