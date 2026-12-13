// MÉTRICAS CUSTOMIZADAS
import { Counter, Rate, Trend } from 'k6/metrics';

// Para cada endpoint: Trend (tempo de resposta) e Rate (percentual de erro).
// Métricas do k6 precisam ser criadas aqui, no contexto de inicialização.
function criarMetricas(nome) {
  return {
    duracao: new Trend(`duracao_${nome}`, true),
    erros: new Rate(`erros_${nome}`),
  };
}

export const metricas = {
  listarProdutos: criarMetricas('listar_produtos'),
  buscarProdutos: criarMetricas('buscar_produtos'),
  listarPedidos: criarMetricas('listar_pedidos'),
  criarPedido: criarMetricas('criar_pedido'),
};

export const pedidosCriados = new Counter('pedidos_criados');

export function registrar(metrica, resposta, statusEsperado) {
  metrica.duracao.add(resposta.timings.duration);
  metrica.erros.add(resposta.status !== statusEsperado);
}
