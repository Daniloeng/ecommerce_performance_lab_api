// Jornada completa de um cliente (usada no MODELO FECHADO)
import { check, group, sleep } from 'k6';
import { login, registrarUsuario } from '../requests/auth.js';
import { adicionarAoCarrinho } from '../requests/cart.js';
import { consultarPedido, criarPedido, listarPedidos } from '../requests/orders.js';
import { buscarProdutos, consultarProduto, listarProdutos } from '../requests/products.js';
import { gerarUsuario } from '../utils/dataGenerator.js';
import { proximaBusca } from '../utils/massa.js';

// THINK TIME: pausa aleatória entre 0,5 s e 1,5 s, simulando o usuário lendo a tela
const pensar = () => sleep(0.5 + Math.random());

export function jornadaCompra() {
  const usuario = gerarUsuario();
  const busca = proximaBusca();
  let token;
  let produtoId;

  group('cadastro e login', () => {
    const cadastro = registrarUsuario(usuario);
    check(cadastro, { 'cadastro: status 201': (r) => r.status === 201 });
    pensar();

    const resposta = login(usuario);
    const ok = check(resposta, {
      'login: status 200': (r) => r.status === 200,
      'login: retornou token': (r) => r.status === 200 && !!r.json('token'),
    });
    // REAPROVEITAMENTO DE DADOS: o token do login é usado nas próximas requisições
    if (ok) token = resposta.json('token');
  });

  if (!token) {
    pensar();
    return;
  }
  pensar();

  group('navegação no catálogo', () => {
    const lista = listarProdutos(busca.categoria);
    check(lista, { 'listar produtos: status 200': (r) => r.status === 200 });
    pensar();

    const resultado = buscarProdutos(busca.termo, busca.categoria);
    const ok = check(resultado, {
      'busca: status 200': (r) => r.status === 200,
      'busca: encontrou produtos': (r) => r.status === 200 && r.json('items').length > 0,
    });
    // REAPROVEITAMENTO DE DADOS: o ID do produto vem do resultado da busca
    if (ok) {
      const itens = resultado.json('items');
      produtoId = itens[Math.floor(Math.random() * itens.length)].id;
    }
  });

  if (!produtoId) {
    pensar();
    return;
  }
  pensar();

  group('compra', () => {
    check(consultarProduto(produtoId), { 'detalhe do produto: status 200': (r) => r.status === 200 });
    pensar();

    const carrinho = adicionarAoCarrinho(token, produtoId, busca.quantidade);
    check(carrinho, { 'carrinho: status 201': (r) => r.status === 201 });
    pensar();

    const pedido = criarPedido(token);
    const criado = check(pedido, { 'criar pedido: status 201': (r) => r.status === 201 });
    pensar();

    // REAPROVEITAMENTO DE DADOS: o ID do pedido criado é consultado em seguida
    if (criado) {
      const pedidoId = pedido.json('id');
      check(consultarPedido(token, pedidoId), {
        'consultar pedido: status 200 e mesmo ID': (r) => r.status === 200 && r.json('id') === pedidoId,
      });
    }

    check(listarPedidos(token), { 'listar pedidos: status 200': (r) => r.status === 200 });
    pensar();
  });
}
