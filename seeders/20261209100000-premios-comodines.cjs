'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Premio de cada ronda (importe de la última ronda superada)
    await queryInterface.bulkInsert('premio', [
      { ronda: 1, importe: 100 },
      { ronda: 2, importe: 1000 },
      { ronda: 3, importe: 10000 },
      { ronda: 4, importe: 100000 },
      { ronda: 5, importe: 1000000 },
    ], {});

    // Catálogo de comodines
    await queryInterface.bulkInsert('comodin', [
      { id_comodin: 1, nombre: '50:50', descripcion: 'Elimina dos respuestas incorrectas' },
      { id_comodin: 2, nombre: 'Consultar al público', descripcion: 'Devuelve porcentajes aleatorios de votación' },
      { id_comodin: 3, nombre: 'Llamada', descripcion: 'Chat de 30 segundos con otro usuario conectado' },
      { id_comodin: 4, nombre: 'Segunda oportunidad', descripcion: 'Permite responder de nuevo si se falla' },
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('comodin', null, {});
    await queryInterface.bulkDelete('premio', null, {});
  }
};
