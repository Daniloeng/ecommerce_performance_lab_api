import http from 'k6/http';
import { params, url } from '../utils/http.js';

export function registrarUsuario(usuario) {
  return http.post(url('/auth/register'), JSON.stringify(usuario), params('POST /auth/register'));
}

export function login({ email, password }) {
  return http.post(url('/auth/login'), JSON.stringify({ email, password }), params('POST /auth/login'));
}
