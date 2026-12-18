'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('respuesta', {
      id_respuesta: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      texto_respuesta: {
        allowNull: false,
        type: Sequelize.STRING(255)
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('respuesta');
  }
};
