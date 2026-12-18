'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('premio', {
      // Ronda 1 a 5. No es autoincremental: la fijamos nosotros en el seeder.
      ronda: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      importe: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('premio');
  }
};
