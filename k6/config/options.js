import { ENV } from './env.js';

// SLO do desafio: latência de até 400 ms. Limite de erros adotado: menor que 1%.
const LATENCIA = ['avg<=400'];
const ERROS = ['rate<0.01'];

export const options = {
  scenarios: {
    // MODELO FECHADO: a carga é definida pela quantidade de usuários virtuais (VUs).
    jornada_compra: {
      executor: 'ramping-vus',
      exec: 'jornadaCompra',
      startVUs: 0,
      // RAMPUP, platô e RAMPDOWN
      stages: [
        { duration: '15s', target: ENV.VUS },
        { duration: '30s', target: ENV.VUS },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '5s',
      gracefulStop: '5s',
    },

    // MODELO ABERTO: a carga é definida pelo throughput (iterações iniciadas por segundo).
    // Cada iteração faz 1 requisição, portanto a taxa equivale a requisições/s.
    carga_catalogo: {
      executor: 'ramping-arrival-rate',
      exec: 'cargaCatalogo',
      startTime: '60s', // começa depois da jornada, para um cenário não interferir no outro
      startRate: 10,
      timeUnit: '1s',
      preAllocatedVUs: 250,
      maxVUs: 400,
      // Degraus de carga para observar a partir de que taxa a API degrada
      stages: [
        { duration: '10s', target: 20 },
        { duration: '5s', target: 50 },
        { duration: '10s', target: 50 },
        { duration: '5s', target: 80 },
        { duration: '10s', target: 80 },
        { duration: '5s', target: ENV.PEAK_RATE },
        { duration: '10s', target: ENV.PEAK_RATE },
        { duration: '5s', target: 0 },
      ],
      gracefulStop: '5s',
    },
  },

  // THRESHOLDS: critérios de aprovação do teste
  thresholds: {
    http_req_duration: LATENCIA,
    http_req_failed: ERROS,

    // Métricas customizadas por endpoint (ver utils/metrics.js)
    duracao_listar_produtos: LATENCIA,
    duracao_buscar_produtos: LATENCIA,
    duracao_listar_pedidos: LATENCIA,
    duracao_criar_pedido: LATENCIA,
    erros_listar_produtos: ERROS,
    erros_buscar_produtos: ERROS,
    erros_listar_pedidos: ERROS,
    erros_criar_pedido: ERROS,
  },
};
