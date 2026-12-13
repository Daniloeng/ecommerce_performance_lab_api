// VARIÁVEIS DE AMBIENTE
// Todas podem ser sobrescritas na linha de comando: k6 run -e NOME=valor main.js
export const ENV = {
  BASE_URL: __ENV.BASE_URL || 'http://localhost:3000',
  USER_PASSWORD: __ENV.USER_PASSWORD || 'Senha@123',
  VUS: Number(__ENV.VUS || 20), // usuários virtuais (modelo fechado)
  PEAK_RATE: Number(__ENV.PEAK_RATE || 130), // pico de requisições/s (modelo aberto)
};
