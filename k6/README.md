# Teste de performance com K6: API de eCommerce

Projeto de teste de performance da [E-commerce Performance Lab API](../README.md).

**SLO (todos os endpoints):** duração média das requisições de até **400 ms** e taxa de erros da aplicação **menor que 1%**.

## Como executar

Pré-requisitos: Node.js 18 ou superior e [K6](https://grafana.com/docs/k6/latest/set-up/install-k6/) (testado com a versão 2.4.0).

**1. Suba a API** (na raiz do repositório):

```bash
npm install
npm start
```

**2. Em outro terminal, execute o teste:**

```bash
cd k6
k6 run main.js
```

**Com relatório HTML** (gerado em `k6/reports/relatorio.html`):

```bash
# Linux, macOS ou Git Bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_PERIOD=2s K6_WEB_DASHBOARD_EXPORT=reports/relatorio.html k6 run main.js
```

```powershell
# Windows PowerShell
$env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_PERIOD="2s"; $env:K6_WEB_DASHBOARD_EXPORT="reports/relatorio.html"; k6 run main.js
```

A execução leva cerca de 2 minutos.

> **O teste termina reprovado (código de saída 99), e isso é esperado:** a API tem endpoints com lentidão e erros acima do SLO. Veja [Resultados](#resultados-e-endpoints-problemáticos-bônus).

> A API guarda os dados em memória. Para comparar execuções nas mesmas condições, reinicie a API antes de cada uma.

## Estrutura do projeto

```
k6/
├── main.js               # ponto de entrada e função setup
├── config/
│   ├── env.js            # variáveis de ambiente
│   └── options.js        # cenários, stages e thresholds
├── data/
│   └── buscas.json       # massa de dados externa
├── requests/             # uma função por chamada da API
│   ├── auth.js  cart.js  orders.js  products.js  status.js
├── scenarios/
│   ├── jornadaCompra.js  # jornada do cliente (modelo fechado)
│   └── cargaCatalogo.js  # carga por throughput (modelo aberto)
├── utils/
│   ├── dataGenerator.js  # dados únicos
│   ├── massa.js          # SharedArray
│   ├── metrics.js        # métricas customizadas
│   └── http.js           # URL base, cabeçalhos e tags
└── reports/              # relatório HTML (não versionado)
```

## Cenários

| Cenário | Modelo | Quando | Carga | O que faz |
|---|---|---|---|---|
| `jornada_compra` | Fechado | 0 a 60 s | 0 → 20 VUs → 0 | cadastro, login, listagem, busca, detalhe, carrinho, pedido, consulta e lista de pedidos |
| `carga_catalogo` | Aberto | 60 a 120 s | 10 → 20 → 50 → 80 → 130 → 0 req/s | alterna entre `GET /products`, `GET /search/products` e `GET /orders` |

Os cenários rodam um depois do outro porque a API degrada conforme o **total** de requisições por segundo. Em paralelo, não daria para saber qual carga causou o problema.

## Onde cada conceito foi aplicado

| # | Conceito | Arquivo | Como foi aplicado |
|---|---|---|---|
| 1 | **Rampup e Rampdown (stages)** | [`config/options.js`](config/options.js) | Em `jornada_compra`, `stages` sobe até 20 VUs em 15 s (rampup), mantém por 30 s e desce a 0 em 10 s (rampdown). `carga_catalogo` usa `stages` em degraus de throughput. |
| 2 | **Think Time (sleep)** | [`scenarios/jornadaCompra.js`](scenarios/jornadaCompra.js) | A função `pensar()` aplica `sleep` aleatório de 0,5 a 1,5 s entre as ações do usuário. O modelo aberto não usa `sleep`, pois quem controla o ritmo é a taxa de chegada. |
| 3 | **Checks** | [`scenarios/jornadaCompra.js`](scenarios/jornadaCompra.js), [`scenarios/cargaCatalogo.js`](scenarios/cargaCatalogo.js) | `check` valida o status das respostas e o conteúdo (token presente, busca com resultados, mesmo ID de pedido). |
| 4 | **Thresholds** | [`config/options.js`](config/options.js) | `avg<=400` (SLO) e `rate<0.01` (erros), no geral (`http_req_duration`, `http_req_failed`) e nas métricas de cada endpoint monitorado. |
| 5 | **Geração dinâmica de dados** | [`utils/dataGenerator.js`](utils/dataGenerator.js) | `gerarUsuario()` cria um e-mail único (data/hora, VU, iteração e trecho aleatório) para cada cadastro, já que a API rejeita e-mail repetido. |
| 6 | **Reaproveitamento de dados de outra request** | [`scenarios/jornadaCompra.js`](scenarios/jornadaCompra.js), [`main.js`](main.js) | O **token** do `POST /auth/login` autentica carrinho e pedidos; o **ID do produto** vem da busca; o **ID do pedido** criado é usado em `GET /orders/:id`. O token do `setup` é usado no modelo aberto. |
| 7 | **Variáveis de ambiente** | [`config/env.js`](config/env.js) | `__ENV` lê `BASE_URL`, `USER_PASSWORD`, `VUS` e `PEAK_RATE`, todas com valor padrão. |
| 8 | **Shared Array (Data Driven Test)** | [`utils/massa.js`](utils/massa.js), [`data/buscas.json`](data/buscas.json) | `SharedArray` carrega o JSON uma única vez para todos os VUs. Cada iteração usa uma linha (termo, categoria e quantidade). |
| 9 | **Função setup** | [`main.js`](main.js) | `setup()` roda uma vez antes dos cenários: verifica se a API está no ar, cadastra um usuário, faz login e devolve o token. |
| 10 | **Métricas customizadas** | [`utils/metrics.js`](utils/metrics.js) | `Trend` (`duracao_*`) e `Rate` (`erros_*`) por endpoint, e `Counter` (`pedidos_criados`). |
| 11 | **Modelo fechado** | [`config/options.js`](config/options.js) | Cenário `jornada_compra`, executor `ramping-vus`: a carga é definida pela quantidade de usuários virtuais. |
| 12 | **Modelo aberto** | [`config/options.js`](config/options.js) | Cenário `carga_catalogo`, executor `ramping-arrival-rate`: a carga é definida pela taxa de chegada, independentemente do tempo de resposta. |
| 13 | **Modularização** | todo o projeto | Configuração, requisições, cenários, utilitários e dados em pastas separadas, ligados por `import` e `export`. |

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | endereço da API |
| `USER_PASSWORD` | `Senha@123` | senha dos usuários criados pelo teste |
| `VUS` | `20` | usuários virtuais no modelo fechado |
| `PEAK_RATE` | `130` | pico de requisições por segundo no modelo aberto |

Exemplo:

```bash
k6 run -e BASE_URL=http://localhost:3000 -e VUS=10 -e PEAK_RATE=60 main.js
```

## Resultados e endpoints problemáticos (bônus)

Resultados da execução no GitHub Actions (13/12/2026), com os valores padrão. Os números variam um pouco entre execuções e máquinas.

| Endpoint | Duração média | Erros | Atende ao SLO? | Problema |
|---|---|---|---|---|
| `GET /products` | 1,28 s | 0% | ❌ | lentidão |
| `GET /search/products` | 1,41 s | 0% | ❌ | lentidão |
| `GET /orders` | 50,73 ms | 44,73% | ❌ | erros 503 |
| `POST /orders` | 53 ms | 89,90% | ❌ | erros 503 |

Geral: duração média de 814,53 ms e 15,12% de requisições com falha (757 de 5.006).

**Quatro endpoints com problema foram encontrados.** O relatório HTML e o resumo dessa execução ficam no artefato `relatorio-k6` da pipeline (veja [GitHub Actions](#github-actions)).

### Relação com a carga

Os problemas aparecem quando a carga sobe. O gráfico "HTTP Performance overview" do dashboard mostra, ao longo do tempo, a taxa de requisições, o p95 da duração e a taxa de falhas:

| Momento da execução | Carga | O que o relatório mostra |
|---|---|---|
| 0 a 60 s | jornada de compra, 15 a 20 req/s | p95 próximo de 50 ms; falhas entre 10% e 15%, vindas de `POST /orders` |
| 70 a 90 s | catálogo, cerca de 50 req/s | p95 sobe para cerca de 200 ms; as falhas voltam |
| 90 a 106 s | cerca de 80 req/s | p95 salta para cerca de 2 s |
| 106 a 116 s | pico, cerca de 130 req/s | p95 em 2,5 s; falhas chegam a cerca de 38% |

Esse comportamento é coerente com as regras de simulação do código da API ([`src/utils/performance.js`](../src/utils/performance.js)), que consideram as requisições por segundo recebidas pela API inteira:

| Endpoint | Regra no código da API |
|---|---|
| `GET /products` | 50 ms até 30 req/s; 200 ms até 60; 800 ms até 100; 2,5 s acima disso |
| `GET /search/products` | 50 ms até 60 req/s; 2 s acima disso |
| `GET /orders` | sem erro até 30 req/s; 15% até 60; 30% até 100; 80% acima disso |
| `POST /orders` | sem erro até 10 req/s; 90% acima disso |

### Conclusões

1. **`GET /products`: degradação gradual de latência.** Passa de cerca de 50 ms para 200 ms, 800 ms e 2,5 s.
2. **`GET /search/products`: degradação abrupta de latência.** Acima de 60 req/s salta de cerca de 50 ms para 2 s.
3. **`GET /orders`: aumento gradual de erros.** Acima de 30 req/s começam os erros 503, que crescem com a carga.
4. **`POST /orders`: aumento abrupto de erros.** Acima de 10 req/s a grande maioria dos pedidos falha com 503.

Contraprova: em uma execução local com carga menor (`-e VUS=5 -e PEAK_RATE=60`), `POST /orders` ficou com 0% de erro, o que confirma que a falha depende da carga.

## GitHub Actions

O workflow [`.github/workflows/k6.yml`](../.github/workflows/k6.yml) sobe a API, executa o teste e publica o relatório. Roda a cada push em `k6/` ou `src/` e também manualmente (aba **Actions** → **Teste de performance K6** → **Run workflow**).

A execução fica **vermelha** (código de saída 99 do K6) porque os thresholds reprovam. Isso é esperado e mostra que a API não cumpre o SLO. Mesmo assim, o relatório é publicado: o dashboard (`relatorio.html`) e o resumo em texto (`resumo.txt`) ficam no artefato `relatorio-k6`, ao final da página da execução. O quadro de thresholds também aparece na aba **Summary** da execução.
