'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Las 2 respuestas incorrectas que quitó el comodín 50:50 en una pregunta de una partida
    await queryInterface.createTable('respuesta_eliminada', {
      id_partida: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      id_pregunta: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      id_respuesta: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER
      }
    });

    await queryInterface.addConstraint('respuesta_eliminada', {
      fields: ['id_partida', 'id_pregunta'],
      type: 'foreign key',
      name: 'fk_re_partida_pregunta',
      references: {
        table: 'partida_pregunta',
        fields: ['id_partida', 'id_pregunta']
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
    await queryInterface.addConstraint('respuesta_eliminada', {
      fields: ['id_pregunta', 'id_respuesta'],
      type: 'foreign key',
      name: 'fk_re_opcion',
      references: {
        table: 'respuestas_pregunta',
        fields: ['id_pregunta', 'id_respuesta']
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('respuesta_eliminada');
  }
};
