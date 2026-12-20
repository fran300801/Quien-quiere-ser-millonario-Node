import { DataTypes, Model } from "sequelize";
import db from "../database/ConexionSequelize.js";

class User extends Model {}
User.init({
  id_user: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(50), allowNull: false },
  email: { type: DataTypes.STRING(100), allowNull: false, unique: true, validate: { isEmail: true } },
  // null para los usuarios que se registran con Google
  pass: { type: DataTypes.STRING(255), allowNull: true },
  rol: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }, // false = jugador, true = admin
  img: { type: DataTypes.STRING(500), allowNull: true }
}, { sequelize: db, tableName: "user", modelName: "User", timestamps: false });

export default User;
