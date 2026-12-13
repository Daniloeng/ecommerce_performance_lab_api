import http from 'k6/http';
import { params, url } from '../utils/http.js';
import { metricas, registrar } from '../utils/metrics.js';

export function listarProdutos(categoria) {
  const resposta = http.get(
    url(`/products?category=${encodeURIComponent(categoria)}&limit=10`),
    params('GET /products'),
  );
  registrar(metricas.listarProdutos, resposta, 200);
  return resposta;
}

export function buscarProdutos(termo, categoria) {
  const resposta = http.get(
    url(`/search/products?q=${encodeURIComponent(termo)}&category=${encodeURIComponent(categoria)}&limit=10`),
    params('GET /search/products'),
  );
  registrar(metricas.buscarProdutos, resposta, 200);
  return resposta;
}

export const consultarProduto = (id) => http.get(url(`/products/${id}`), params('GET /products/:id'));
