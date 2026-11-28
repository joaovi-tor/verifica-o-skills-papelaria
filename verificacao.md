# Verificação da análise de vendas de papelaria

**Avaliação — pronta para compartilhar como descrição dos registros de janeiro a março de 2026.**

## Base e método

Li `.agents/vendas_papelaria.csv`, `papelaria_limpa.csv`, `resumo.md` e `graficos.py`. Usei apenas arquivos locais e executei os cálculos com `.venv/Scripts/python.exe`. Somei `quantidade * preco_unitario` com `Decimal`, contei as linhas e os identificadores únicos separadamente e somei `quantidade` para obter as unidades.

| Base | Linhas | IDs distintos | Unidades | Valor vendido |
|---|---:|---:|---:|---:|
| CSV original | 182 | 180 | 550 | R$ 20.066,00 |
| CSV limpo | 180 | 180 | 548 | R$ 20.059,00 |

Comparei as 180 linhas da cópia limpa com o original após remover as ocorrências repetidas de `V0010` e `V0020`, aparar espaços em seis registros de cidade, padronizar três registros de Acessórios e preencher quatro pagamentos vazios. As duplicatas explicam a diferença de R$ 7,00 e duas unidades. Todos os valores recalculados por linha coincidiram com `valor_venda`. Os hashes SHA-256 dos dois CSVs foram iguais antes e depois da primeira execução dos gráficos.

## Reconciliação por categoria

| Categoria | Valor vendido | Vendas | Unidades |
|---|---:|---:|---:|
| Acessórios | R$ 10.517,00 | 65 | 196 |
| Livros | R$ 7.438,00 | 54 | 161 |
| Papelaria | R$ 2.104,00 | 61 | 191 |
| **Total** | **R$ 20.059,00** | **180** | **548** |

As três somas por categoria coincidiram com os totais calculados diretamente no CSV limpo. A conferência por cidade também fechou, com Campinas em R$ 8.578,00 e 70 vendas, Santos em R$ 6.937,50 e 60 vendas e Sorocaba em R$ 4.543,50 e 50 vendas.

## Gráficos e conclusões

Confirmei no código que `graficos.py` lê `papelaria_limpa.csv` e soma `valor_venda` por categoria e por cidade. Executei o script, comparei os valores passados aos dois gráficos com os subtotais recalculados e regenerei os PNGs. As barras partem de zero e os dois gráficos usam o mesmo limite de escala. A conferência dos gráficos foi feita pelo código e pelos dados passados à renderização.

O valor de R$ 20.059,00 no resumo estava correto. Explicitei as 180 vendas e as 548 unidades e incluí as lideranças verificadas. As conclusões se limitam aos registros locais de 1º de janeiro a 31 de março de 2026.
"