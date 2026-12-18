'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Las 4 opciones posibles de cada pregunta
    await queryInterface.createTable('respuestas_pregunta', {
      id_pregunta: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
        references: {
          model: { tableName: 'pregunta' },
          key: 'id_pregunta'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      id_respuesta: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
        references: {
          model: { tableName: 'respuesta' },
          key: 'id_respuesta'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('respuestas_pregunta');
  }
};
