'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
async up(queryInterface, Sequelize) {
    await queryInterface.createTable('partida', {
      id_partida: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      id_user: {
        type: Sequelize.INTEGER,
        references: {
          model: {
            tableName: 'user'
          },
          key: 'id_user'
        }
      },
      fecha_inicio: Sequelize.DATE,
      fecha_fin: Sequelize.DATE,
      ronda_actual: Sequelize.INTEGER,
      premio_acumulado: Sequelize.INTEGER,
      estado: Sequelize.ENUM('en curso', 'ganada', 'perdida'),
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('partida');
  }
};