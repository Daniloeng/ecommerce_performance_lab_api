// Carga por throughput (usada no MODELO ABERTO)
import { check } from 'k6';
import exec from 'k6/execution';
import { listarPedidos } from '../requests/orders.js';
import { buscarProdutos, listarProdutos } from '../requests/products.js';
import { proximaBusca } from '../utils/massa.js';

// Sem sleep de propósito: no modelo aberto, quem controla o ritmo é a taxa de chegada.
export function cargaCatalogo(dados) {
  const busca = proximaBusca();
  const operacao = exec.scenario.iterationInTest % 3; // distribui a carga em 3 endpoints

  if (operacao === 0) {
    check(listarProdutos(busca.categoria), { 'listar produtos: status 200': (r) => r.status === 200 });
  } else if (operacao === 1) {
    check(buscarProdutos(busca.termo, busca.categoria), { 'busca: status 200': (r) => r.status === 200 });
  } else {
    // Token gerado uma única vez na função setup()
    check(listarPedidos(dados.token), { 'listar pedidos: status 200': (r) => r.status === 200 });
  }
}
