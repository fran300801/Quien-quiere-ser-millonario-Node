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
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: { tableName: 'user' },
          key: 'id_user'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      fecha_inicio: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      fecha_fin: {
        allowNull: true,
        type: Sequelize.DATE
      },
      ronda_actual: {
        allowNull: false,
        defaultValue: 1,
        type: Sequelize.INTEGER
      },
      // Importe de la última ronda superada. Si falla, pasa a 0.
      premio_acumulado: {
        allowNull: false,
        defaultValue: 0,
        type: Sequelize.INTEGER
      },
      // plantada: el jugador se retira antes de la pregunta y se queda el premio.
      // ganada: ha superado las 5 rondas.
      estado: {
        allowNull: false,
        defaultValue: 'en_curso',
        type: Sequelize.ENUM('en_curso', 'plantada', 'ganada', 'perdida')
      },
    });

    // Para las consultas de ranking y estadísticas por usuario
    await queryInterface.addIndex('partida', ['id_user', 'estado'], {
      name: 'idx_partida_user_estado'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('partida');
  }
};
