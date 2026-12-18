'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('comodin', {
      id_comodin: {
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
      descripcion: {
        allowNull: false,
        type: Sequelize.STRING(255)
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('comodin');
  }
};
