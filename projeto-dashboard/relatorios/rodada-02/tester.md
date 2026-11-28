# Testes da rodada 02

**Status APROVADO.** A suíte completa retornou código 0 em Python e no Edge. O novo ícone foi carregado com HTTP 200 e nenhuma solicitação devolveu erro.

## Versão examinada

| Arquivo | SHA-256 |
| --- | --- |
| `preparar.py` | `585C2F8985A23853E5378F6C8003CF2B61C0C01E4DA8AC30DB5DA0B0127A46FD` |
| `README.md` | `C143920A51413FB67C1C922F149810CB7E1802080306451775837DDD8EA0509C` |
| `site/estilo.css` | `1FD86829A46FE3432F3B990FB35EA0C2F5E1BE1D1CAF569E433E1DC1407A104F` |
| `site/favicon.png` | `34D5781A646EAFC0A43E0A7F57F144823D708D33882A99ACE37ADBF14A97C3E8` |
| `site/index.html` | `4B0D6AC3E17DC4AE05A1A6D6B5C5D9FCB92AFC75FE064204C5D77140CF1EE0A9` |
| `site/painel.js` | `87C8CB4E970C97229871B42DF802DADD7D36953792D51D816D87C4368480D8A1` |
| `site/vendas.json` | `43E6E0EBEA401E2FAD38669B0E3845BD53C9DD7F80BC2BF5A6FBC61076920E98` |
| `testes/navegador.mjs` | `A250A5557E64942359554D62093EA2D14543DE520EFFB46F2D0F7B3E1849690E` |
| `testes/testar_dados.py` | `782A343E369A5841298A9401ADE7EB018DAA8B1AA8B6C36BD845F02EC2724182` |
| `testes/testar_site.mjs` | `9C36F27D9FA7A1BDB31359BB37473BBCB449FFE02D42D59236D7951116A94002` |

## Comandos e resultados

- `.venv\Scripts\python.exe projeto-dashboard\testes\testar_dados.py` retornou seis testes `ok`. Os dois CSVs preservados mantiveram o SHA-256 inicial. Os 180 registros, com 548 unidades, totalizaram R$ 20.059,00 e ticket médio de R$ 111,44. As somas por cidade e por categoria e o exemplo de três vendas coincidiram com os valores esperados.
- O teste de preparo executou o script em cópias temporárias. Reproduziu byte a byte o JSON publicado e confirmou que ID duplicado e cidade vazia provocam falha antes da geração do arquivo.
- `node projeto-dashboard\testes\testar_site.mjs` retornou código 0 no Node v24.21.0 e Microsoft Edge headless com 24 verificações `OK`. Indicadores, rótulos e escalas dos gráficos e todas as células da tabela coincidiram com os dados em cada seleção, incluindo seis filtros isolados, nove cruzamentos, um cruzamento vazio e limpeza. Tab, setas e Enter acionaram os controles reais. As telas de 1440 × 900 e 375 × 812 passaram nas verificações de largura disponível e dimensão dos textos e controles.
- A suíte exigiu HTTP 200 no ícone e nas duas cargas de dados, nenhum HTTP de erro e nenhum erro JavaScript. A amostra para vazio foi servida somente pelo teste. Ela manteve as duas opções de filtros, mostrava três valores zerados e o aviso ao combinar Santos com Acessórios, e voltou aos registros da amostra após limpar.

Os scripts e seus nomes de verificações estão em `projeto-dashboard/testes/`. Nenhum problema precisa voltar ao construtor e nenhuma verificação obrigatória ficou pendente.
