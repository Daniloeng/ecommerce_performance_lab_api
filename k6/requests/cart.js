import http from 'k6/http';
import { params, url } from '../utils/http.js';

export function adicionarAoCarrinho(token, productId, quantity) {
  return http.post(
    url('/cart/items'),
    JSON.stringify({ productId, quantity }),
    params('POST /cart/items', token),
  );
}
