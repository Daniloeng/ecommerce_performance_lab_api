// GERAÇÃO DINÂMICA DE DADOS
import exec from 'k6/execution';
import { ENV } from '../config/env.js';

// A API recusa e-mail repetido (409). O e-mail combina data/hora, número do VU,
// número da iteração e um trecho aleatório para nunca se repetir.
export function gerarUsuario(prefixo = 'k6') {
  const vu = exec.vu.idInTest || 0;
  const iteracao = vu ? exec.vu.iterationInScenario : 0;
  const aleatorio = Math.random().toString(36).slice(2, 8);
  const id = `${Date.now()}_${vu}_${iteracao}_${aleatorio}`;

  return {
    name: `Usuario ${id}`,
    email: `${prefixo}_${id}@teste.local`,
    password: ENV.USER_PASSWORD,
  };
}
