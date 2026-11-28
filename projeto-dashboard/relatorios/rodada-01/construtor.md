# Construção · rodada 01

**Status do construtor** **APROVADO** para entrega ao tester. Testes independentes no navegador **PENDENTES** nesta etapa.

## Versão examinada

SHA-256 dos arquivos executáveis e dos dados da entrega.

| Arquivo | SHA-256 |
|---|---|
| `papelaria_limpa.csv` | `543c97179ced2ce2c6bfdeca0693d19bc1bd4ba78a7bed7eac7a33c7f1dd9930` |
| `.agents/vendas_papelaria.csv` | `bf95b7609e30eb7e3e6a30cfc16e43d9fb5bdfc48a410e49148cceb92e2494ff` |
| `preparar.py` | `585c2f8985a23853e5378f6c8003cf2b61c0c01e4da8ac30db5da0b0127a46fd` |
| `site/estilo.css` | `1fd86829a46fe3432f3b990fb35ea0c2f5e1be1d1caf569e433e1dc1407a104f` |
| `site/index.html` | `7af9ba92719b63a8e7cb4491d2c40bc8de2e3e19a9fe5370c03551d2e862aafa` |
| `site/painel.js` | `87c8cb4e970c97229871b42df802dadd7d36953792d51d816d87c4368480d8a1` |
| `site/vendas.json` | `43e6e0ebea401e2fad38669b0e3845bd53c9dd7f80bc2bf5a6fbc61076920e98` |

## O que foi entregue

O script lê a base com pandas, verifica os valores monetários com `Decimal` e escreve `site/vendas.json`. O site carrega o JSON por HTTP e usa o mesmo conjunto filtrado nos indicadores, nos dois gráficos e na tabela. Os gráficos têm barras horizontais, valores visíveis e uma escala comum a partir de zero para cada seleção. A tabela tem rolagem própria, os filtros usam controles nativos e os cartões se empilham em telas pequenas. O README registra a linhagem e os comandos.

## Exploração e conferência

A skill `explore-data` orientou a conferência de estrutura, lacunas e duplicatas. A base tratada tem 180 linhas, nove colunas e 180 identificadores únicos. Nenhuma coluna tem campos vazios e há quatro pagamentos “Não informado”. A quantidade vai de 1 a 5, o preço unitário vai de R$ 3,50 a R$ 95,00 e cada linha tem data entre 01/01/2026 e 31/03/2026. As três cidades e as três categorias formam nove pares com vendas. A base tem seis produtos e quatro formas de pagamento, incluindo o marcador de informação ausente.

A conferência orientada por `validate-data` fechou 180 vendas, 548 unidades, R$ 20.059,00 vendidos e ticket médio de R$ 111,44. Os subtotais por categoria foram R$ 10.517,00 em Acessórios, R$ 7.438,00 em Livros e R$ 2.104,00 em Papelaria. Por cidade, foram R$ 8.578,00 em Campinas, R$ 6.937,50 em Santos e R$ 4.543,50 em Sorocaba. Os dois recortes fecham no mesmo total. A escala comum evita que duas barras de mesmo comprimento representem valores diferentes dentro da seleção.

## Comandos e evidências

- `.venv/Scripts/python.exe projeto-dashboard/preparar.py` gerou `site/vendas.json` com 180 linhas de vendas.
- `node --check projeto-dashboard/site/painel.js` retornou código zero.
- `.venv/Scripts/python.exe -c "import pandas as p; d=p.read_csv('papelaria_limpa.csv'); print(d.isna().sum(), d.nunique(), d.duplicated().sum()); print(d.groupby('categoria').valor_venda.agg(['count','sum'])); print(d.groupby('cidade').valor_venda.agg(['count','sum'])); print(d.valor_venda.mean())"` conferiu preenchimento, cardinalidade, duplicatas, agrupamentos e ticket.
- `Get-FileHash papelaria_limpa.csv, .agents/vendas_papelaria.csv` retornou os mesmos hashes antes e depois do preparo. A entrega foi escrita em `projeto-dashboard/`.

## Pendências e responsáveis

O tester deve conferir de forma independente o preparo e executar a suíte no navegador. Como os nove pares de cidade e categoria existem na base, o cenário vazio precisa de uma amostra controlada. O arquivo `data-vizualization/skill.md` está vazio. Os gráficos seguiram os requisitos do projeto e a avaliação visual de `validate-data`.
