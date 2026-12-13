import http from 'k6/http';
import { params, url } from '../utils/http.js';
import { metricas, pedidosCriados, registrar } from '../utils/metrics.js';

export function criarPedido(token) {
  const resposta = http.post(url('/orders'), null, params('POST /orders', token));
  registrar(metricas.criarPedido, resposta, 201);
  if (resposta.status === 201) pedidosCriados.add(1);
  return resposta;
}

export function listarPedidos(token) {
  const resposta = http.get(url('/orders'), params('GET /orders', token));
  registrar(metricas.listarPedidos, resposta, 200);
  return resposta;
}

export const consultarPedido = (token, id) =>
  http.get(url(`/orders/${id}`), params('GET /orders/:id', token));
