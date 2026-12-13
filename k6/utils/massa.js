// SHARED ARRAY (DATA DRIVEN TEST)
import { SharedArray } from 'k6/data';
import exec from 'k6/execution';

// O arquivo é lido uma única vez e compartilhado entre todos os VUs (economiza memória).
const buscas = new SharedArray('buscas', () => JSON.parse(open('../data/buscas.json')));

// Percorre a massa em sequência: cada iteração usa a próxima linha.
export function proximaBusca() {
  return buscas[exec.scenario.iterationInTest % buscas.length];
}
