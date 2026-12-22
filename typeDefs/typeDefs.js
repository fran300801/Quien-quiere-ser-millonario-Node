import { gql } from 'graphql-tag';

const typeDefs = gql`

type RankingUsuario {
    posicion: Int
    nombre: String
    premio_total: Float
    partidas: Int
    ganadas: Int
}

type RankingResponse {
    premios_totales_de_todos: Float
    ranking: [RankingUsuario]
}

type PreguntaFallada {
    texto_pregunta: String
    categoria: String
    ronda: Int
}

type MisEstadisticas {
    partidas_jugadas: Int
    ganadas: Int
    plantadas: Int
    perdidas: Int
    premio_total: Float
    mejor_premio: Float
    preguntas_respondidas: Int
    aciertos: Int
    porcentaje_acierto: Float
    preguntas_falladas: [PreguntaFallada]
}

type Query {
    ranking: RankingResponse
    misEstadisticas: MisEstadisticas
}
`

export default typeDefs
