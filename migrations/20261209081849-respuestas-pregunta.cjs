'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
async up(queryInterface, Sequelize) {
    await queryInterface.createTable('respuestas_pregunta', {
      id_pregunta: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: {
            tableName: 'pregunta'
          },
          key: 'id_pregunta'
        }
      },
      id_respuesta: {
        allowNull: true,
        type: Sequelize.INTEGER,
        references: {
          model: {
            tableName: 'respuesta'
          },
          key: 'id_respuesta'
        }
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('respuestas_pregunta');
  }
};