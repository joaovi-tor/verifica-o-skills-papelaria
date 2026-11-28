# Entrega do dashboard de vendas

**APROVADO na rodada 02.** Construtor, tester e revisor aprovaram a mesma versão. Os hashes SHA-256 do produto e dos testes constam nos relatórios desta rodada.

- [Construção](rodada-02/construtor.md)
- [Testes](rodada-02/tester.md)
- [Revisão](rodada-02/revisor.md)

## Resultado

O painel usa `papelaria_limpa.csv`. Cada ID de venda aparece em uma única linha. Sem filtros, o painel mostra R$ 20.059,00 em valor vendido, 180 vendas e R$ 111,44 de ticket médio. Os filtros de cidade e categoria atualizam os três indicadores, os dois gráficos e a tabela.

Os hashes dos dois CSVs e dos cinco arquivos da atividade anterior foram comparados antes e depois da entrega e coincidiram. A equipe aplicou `explore-data` e `validate-data`. O arquivo da skill em `.agents/skills/data-vizualization/skill.md` estava vazio. As escolhas e a revisão dos gráficos seguiram os critérios do projeto e de `validate-data`.

## Verificações

Os seis testes Python passaram. Eles conferiram preservação da fonte, estrutura, tipos, preenchimento, duplicatas, preparo reproduzível e totais e agrupamentos calculados de forma independente, incluindo um exemplo de resultado conhecido.

As 24 verificações no Edge passaram. Elas conferiram valores e agrupamentos exibidos, tabela, filtros isolados e combinados, estado vazio, limpeza, teclado e telas de 1440 × 900 e 375 × 812. A rodada 01 registrou um HTTP 404 no ícone da aba. A rodada 02 confirmou HTTP 200 para o ícone, ausência de erros HTTP e JavaScript e nenhum teste obrigatório pendente.

## Como abrir

Na pasta `multiagentes`, execute no terminal PowerShell do VS Code:

```powershell
.venv\Scripts\python.exe -m http.server 8000 --bind 127.0.0.1 --directory projeto-dashboard\site
```

Abra [o painel no navegador](http://127.0.0.1:8000/). Use **Ctrl+C** no terminal para encerrar. A pasta publicável é `projeto-dashboard/site/`. Os comandos de preparo e testes estão no [README](../README.md).
