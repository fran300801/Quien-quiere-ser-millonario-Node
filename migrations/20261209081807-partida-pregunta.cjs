
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('partida_pregunta', {
      id_partida: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
        references: {
          model: {
            tableName: 'partida'
          },
          key: 'id_partida'
        }
      },
      id_pregunta: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
        references: {
          model: {
            tableName: 'pregunta'
          },
          key: 'id_pregunta'
        }
      },
      ronda: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      id_respuesta_fallida: {
        allowNull: true,
        type: Sequelize.INTEGER,
        references: {
          model: {
            tableName: 'respuesta'
          },
          key: 'id_respuesta'
        }
      },
      id_respuesta_elegida: {
        allowNull: true,
        type: Sequelize.INTEGER,
        references: {
          model: {
            tableName: 'respuesta'
          },
          key: 'id_respuesta'
        }
      },
      correcta: {
        allowNull: true,
        type: Sequelize.BOOLEAN
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('partida_pregunta');
  }
};
