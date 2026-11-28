# Análise de vendas de papelaria

O arquivo original, `.agents/vendas_papelaria.csv`, contém **182 linhas de dados e 8 colunas**, com registros de 1º de janeiro a 31 de março de 2026. Cada linha representa uma venda, identificada por `id_venda`. Há 180 identificadores distintos.

| Coluna | Valores distintos no original | Vazios |
|---|---:|---:|
| id_venda | 180 | 0 |
| data | 90 | 0 |
| cidade | 6 | 0 |
| categoria | 4 | 0 |
| produto | 6 | 0 |
| quantidade | 5 | 0 |
| preco_unitario | 6 | 0 |
| forma_pagamento | 3 | 4 |

A quantidade variou de 1 a 5 e o preço unitário, de 3,50 a 95,00. Os dois campos estavam preenchidos com valores positivos.

## Problemas encontrados e tratamento aplicado

- **2 duplicatas exatas**, uma de `V0010` e outra de `V0020`. Comparei as oito colunas originais antes de alterar qualquer campo e mantive a primeira ocorrência de cada linha repetida. Após essa etapa, cada identificador aparece uma vez.
- **6 cidades com espaços nas extremidades**. Removi esses espaços, consolidando as grafias em Campinas, Santos e Sorocaba.
- **3 registros com a categoria escrita como “acessórios”**. Padronizei as categorias para Livros, Papelaria e Acessórios.
- **4 pagamentos vazios** (2,2% das linhas originais). Preenchi esses campos com “Não informado”.

Na cópia tratada, **180 vendas** (uma por `id_venda`) somaram **R$ 20.059,00** e **548 unidades**. O valor vendido é a soma de `quantidade * preco_unitario`, calculada com aritmética decimal.

Acessórios liderou em valor vendido (R$ 10.517,00) e em número de vendas (65). Campinas liderou entre as cidades nas duas métricas, com R$ 8.578,00 em 70 vendas. Os subtotais das três categorias somam R$ 20.059,00 e 180 vendas.

A cópia `papelaria_limpa.csv` tem **180 linhas de dados e 9 colunas**, delimitadas por vírgula, com codificação UTF-8 com BOM. Os cálculos e a comparação com o original foram executados com `.venv/Scripts/python.exe`.
