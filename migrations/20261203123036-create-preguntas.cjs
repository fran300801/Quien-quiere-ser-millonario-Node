'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pregunta', {
      id_pregunta: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      texto_pregunta: Sequelize.STRING,
      id_respuesta_correcta: {
        type: Sequelize.INTEGER,
        references: {
          model: {
            tableName: 'respuesta'
          },
          key: 'id_respuesta'
        }
      },
      categoria: Sequelize.STRING,
      dificultad: Sequelize.INTEGER,
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pregunta');
  }
};