import { rankingGet } from '../controllers/estadisticasControllerGraphQL.js';

const resolvers_public = {
  Query: {
    ranking: (_, __, context) => rankingGet(context && context.redisClient)
  }
};

export default resolvers_public;