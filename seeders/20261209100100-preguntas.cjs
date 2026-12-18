'use strict';

// Pregunta n: sus 4 respuestas usan los ids 4n-3 a 4n.
// "correcta" es la posición (0-3) de la respuesta correcta dentro de esas 4.
const preguntas = [
  { texto: '¿Cuál es la capital de Francia?', categoria: 'Geografía', dificultad: 1, correcta: 1,
    respuestas: ['Madrid', 'París', 'Roma', 'Berlín'] },
  { texto: '¿Cuántos días tiene una semana?', categoria: 'General', dificultad: 1, correcta: 2,
    respuestas: ['Cinco', 'Seis', 'Siete', 'Ocho'] },
  { texto: '¿Cuántos planetas tiene el Sistema Solar?', categoria: 'Ciencia', dificultad: 2, correcta: 1,
    respuestas: ['Siete', 'Ocho', 'Nueve', 'Diez'] },
  { texto: '¿Qué significan las siglas HTML?', categoria: 'Informática', dificultad: 2, correcta: 0,
    respuestas: ['HyperText Markup Language', 'High Tech Modern Language', 'HyperTransfer Markup Language', 'Home Tool Markup Language'] },
  { texto: '¿Quién pintó La Gioconda?', categoria: 'Arte', dificultad: 3, correcta: 2,
    respuestas: ['Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Miguel Ángel'] },
  { texto: '¿Cuál es el océano más grande del mundo?', categoria: 'Geografía', dificultad: 3, correcta: 2,
    respuestas: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'] },
  { texto: '¿En qué año llegó el ser humano a la Luna?', categoria: 'Historia', dificultad: 4, correcta: 1,
    respuestas: ['1965', '1969', '1972', '1959'] },
  { texto: '¿Qué elemento químico tiene el símbolo Au?', categoria: 'Ciencia', dificultad: 4, correcta: 1,
    respuestas: ['Plata', 'Oro', 'Aluminio', 'Argón'] },
  { texto: '¿Quién escribió "La Regenta"?', categoria: 'Literatura', dificultad: 5, correcta: 1,
    respuestas: ['Benito Pérez Galdós', 'Leopoldo Alas "Clarín"', 'Emilia Pardo Bazán', 'Miguel de Unamuno'] },
  { texto: '¿En qué año se promulgó la Constitución de Cádiz?', categoria: 'Historia', dificultad: 5, correcta: 2,
    respuestas: ['1808', '1789', '1812', '1823'] },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const respuestas = [];
    const preguntasRows = [];
    const opciones = [];

    preguntas.forEach((p, i) => {
      const idPregunta = i + 1;
      p.respuestas.forEach((texto, j) => {
        const idRespuesta = i * 4 + j + 1;
        respuestas.push({ id_respuesta: idRespuesta, texto_respuesta: texto });
        opciones.push({ id_pregunta: idPregunta, id_respuesta: idRespuesta });
      });
      preguntasRows.push({
        id_pregunta: idPregunta,
        texto_pregunta: p.texto,
        id_respuesta_correcta: i * 4 + p.correcta + 1,
        categoria: p.categoria,
        dificultad: p.dificultad,
      });
    });

    // Orden: respuesta -> pregunta (referencia a la correcta) -> opciones
    await queryInterface.bulkInsert('respuesta', respuestas, {});
    await queryInterface.bulkInsert('pregunta', preguntasRows, {});
    await queryInterface.bulkInsert('respuestas_pregunta', opciones, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('respuestas_pregunta', null, {});
    await queryInterface.bulkDelete('pregunta', null, {});
    await queryInterface.bulkDelete('respuesta', null, {});
  }
};
