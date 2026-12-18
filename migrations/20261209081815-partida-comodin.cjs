'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Comodines usados en una partida.
    // PK (id_partida, id_comodin): cada comodín solo se puede usar UNA vez por partida.
    await queryInterface.createTable('partida_comodin', {
      id_partida: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      id_comodin: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
        references: {
          model: { tableName: 'comodin' },
          key: 'id_comodin'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      // Pregunta en la que se usó
      id_pregunta: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
    });

    await queryInterface.addConstraint('partida_comodin', {
      fields: ['id_partida', 'id_pregunta'],
      type: 'foreign key',
      name: 'fk_pc_partida_pregunta',
      references: {
        table: 'partida_pregunta',
        fields: ['id_partida', 'id_pregunta']
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('partida_comodin');
  }
};
