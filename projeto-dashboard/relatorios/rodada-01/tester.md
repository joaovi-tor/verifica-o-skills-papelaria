# Testes da rodada 01

**Status REPROVADO.** Os comportamentos de vendas passaram. O Edge solicitou o ícone padrão e recebeu HTTP 404. A correção do ícone volta ao construtor. A suíte agora exige zero respostas HTTP com falha.

## Versão examinada

| Arquivo | SHA-256 |
| --- | --- |
| `preparar.py` | `585C2F8985A23853E5378F6C8003CF2B61C0C01E4DA8AC30DB5DA0B0127A46FD` |
| `site/estilo.css` | `1FD86829A46FE3432F3B990FB35EA0C2F5E1BE1D1CAF569E433E1DC1407A104F` |
| `site/index.html` | `7AF9BA92719B63A8E7CB4491D2C40BC8DE2E3E19A9FE5370C03551D2E862AAFA` |
| `site/painel.js` | `87C8CB4E970C97229871B42DF802DADD7D36953792D51D816D87C4368480D8A1` |
| `site/vendas.json` | `43E6E0EBEA401E2FAD38669B0E3845BD53C9DD7F80BC2BF5A6FBC61076920E98` |
| `testes/navegador.mjs` | `A250A5557E64942359554D62093EA2D14543DE520EFFB46F2D0F7B3E1849690E` |
| `testes/testar_dados.py` | `ACF4E944E96DD2F50A761F13CA57CBF1E729964CDA3908A080119A3C5DE0A4F8` |
| `testes/testar_site.mjs` | `37E1D82C6C94708150924C514CC53FCDFCF261914D47055145029237849A3B94` |

## Comandos e evidências

- `.venv\Scripts\python.exe projeto-dashboard\testes\testar_dados.py` retornou código 0 com cinco testes. O script usa `csv` e `Decimal` para reconciliar cada registro e os totais conhecidos. Confere os hashes de entrada, colunas, tipos, ausências, IDs únicos, totais, somas por cidade e categoria e um exemplo de três vendas.
- `node projeto-dashboard\testes\testar_site.mjs` retornou código 1 no Edge headless após confirmar `[["/favicon.ico", 404]]`. A suíte reproduz a navegação HTTP, confere os três indicadores, rótulos e dimensões das barras, as nove células por linha, os seis filtros isolados, as nove combinações, teclado, limpeza e erros JavaScript. O teste mediu a página em 1440 × 900 e 375 × 812.
- Como os nove pares da base real possuem vendas, o servidor de teste também entrega uma amostra com somente Campinas/Acessórios e Santos/Livros. A seleção Santos/Acessórios mostrou mensagem de vazio e três indicadores zerados, sem `NaN`. O botão restabeleceu a amostra.
- A primeira execução com navegador dentro do sandbox não abriu a porta de depuração. Com a autorização de execução fora do sandbox, o Chrome DevTools Protocol abriu normalmente. O primeiro teste de Enter falhou porque o evento de teste não enviava o caractere de ativação do teclado. Corrigida a simulação, o botão foi acionado por Tab e Enter e o resultado completo retornou.
