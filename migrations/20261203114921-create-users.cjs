'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user', {
      id_user: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      nombre: {
        allowNull: false,
        unique: true,
        type: Sequelize.STRING(50)
      },
      email: {
        allowNull: false,
        unique: true,
        type: Sequelize.STRING(100)
      },
      // NULL para los usuarios que se registran con Google (no tienen contraseña)
      pass: {
        allowNull: true,
        type: Sequelize.STRING(255)
      },
      rol: {
        allowNull: false,
        defaultValue: false,
        type: Sequelize.BOOLEAN
      },
      img: {
        allowNull: true,
        type: Sequelize.STRING(500)
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('user');
  }
};
