'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Preguntas que han salido en una partida y cómo se respondieron.
    //  - PK (id_partida, id_pregunta): una pregunta no se repite en la misma partida
    //  - UNIQUE (id_partida, ronda): una sola pregunta por ronda
    //  - id_respuesta_fallida: primer intento fallido (solo con "Segunda oportunidad")
    //  - id_respuesta_elegida: respuesta definitiva
    //  - correcta: NULL mientras no se ha respondido
    await queryInterface.createTable('partida_pregunta', {
      id_partida: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
        references: {
          model: { tableName: 'partida' },
          key: 'id_partida'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      id_pregunta: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
        references: {
          model: { tableName: 'pregunta' },
          key: 'id_pregunta'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      ronda: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      id_respuesta_fallida: {
        allowNull: true,
        type: Sequelize.INTEGER
      },
      id_respuesta_elegida: {
        allowNull: true,
        type: Sequelize.INTEGER
      },
      correcta: {
        allowNull: true,
        type: Sequelize.BOOLEAN
      }
    });

    await queryInterface.addConstraint('partida_pregunta', {
      fields: ['id_partida', 'ronda'],
      type: 'unique',
      name: 'uq_partida_ronda'
    });

    // La respuesta elegida/fallida tiene que ser una de las 4 opciones de esa pregunta
    await queryInterface.addConstraint('partida_pregunta', {
      fields: ['id_pregunta', 'id_respuesta_elegida'],
      type: 'foreign key',
      name: 'fk_pp_elegida',
      references: {
        table: 'respuestas_pregunta',
        fields: ['id_pregunta', 'id_respuesta']
      }
    });
    await queryInterface.addConstraint('partida_pregunta', {
      fields: ['id_pregunta', 'id_respuesta_fallida'],
      type: 'foreign key',
      name: 'fk_pp_fallida',
      references: {
        table: 'respuestas_pregunta',
        fields: ['id_pregunta', 'id_respuesta']
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('partida_pregunta');
  }
};
