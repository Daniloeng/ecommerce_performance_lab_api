// Ponto de entrada do teste: k6 run main.js
import { fail } from 'k6';
import { login, registrarUsuario } from './requests/auth.js';
import { consultarStatus } from './requests/status.js';
import { gerarUsuario } from './utils/dataGenerator.js';

export { options } from './config/options.js';
export { jornadaCompra } from './scenarios/jornadaCompra.js';
export { cargaCatalogo } from './scenarios/cargaCatalogo.js';

// FUNÇÃO SETUP: executa uma única vez, antes dos cenários.
export function setup() {
  const status = consultarStatus();
  if (status.status !== 200) fail('API indisponível. Verifique se ela está rodando e a BASE_URL.');

  const usuario = gerarUsuario('setup');
  const cadastro = registrarUsuario(usuario);
  if (cadastro.status !== 201) fail(`Cadastro no setup falhou: ${cadastro.status}`);

  const resposta = login(usuario);
  if (resposta.status !== 200) fail(`Login no setup falhou: ${resposta.status}`);

  // O retorno é entregue às funções dos cenários
  return { token: resposta.json('token') };
}
