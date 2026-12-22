import { miasGet } from '../controllers/estadisticasControllerGraphQL.js';

const resolvers_private = {
  Query: {
    misEstadisticas: (_, __, context) => {
      if (!context || !context.uid) {
        throw new Error('No tienes permisos para acceder a esta informacion.');
      }
      return miasGet(context.uid);
    }
  }
};

export default resolvers_private;