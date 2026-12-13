import { ENV } from '../config/env.js';

export const url = (caminho) => `${ENV.BASE_URL}${caminho}`;

// Monta cabeçalhos e a tag "name", que agrupa URLs com IDs diferentes no relatório.
export function params(nome, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return { headers, tags: { name: nome } };
}
