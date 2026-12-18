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
      texto_pregunta: {
        allowNull: false,
        type: Sequelize.STRING(255)
      },
      id_respuesta_correcta: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: { tableName: 'respuesta' },
          key: 'id_respuesta'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      categoria: {
        allowNull: false,
        type: Sequelize.STRING(50)
      },
      // 1 (muy fácil) a 5 (muy difícil). Coincide con la ronda en la que sale.
      dificultad: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pregunta');
  }
};
