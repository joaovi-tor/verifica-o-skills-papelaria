# Revisão · rodada 01

**Status** **REPROVADO** pelo HTTP 404 do ícone. A análise numérica está conferida. A correção do site e a execução da suíte sobre a versão corrigida ficam **PENDENTES**.

## Versão examinada

Os hashes do produto e da base estão no [relatório do construtor](construtor.md). O HTML examinado tinha SHA-256 `7af9ba92719b63a8e7cb4491d2c40bc8de2e3e19a9fe5370c03551d2e862aafa`. O teste de interface revisado tinha SHA-256 `ff8b19535cca29cd9f176e283e8d064c2e01df8a5986e4756e24e1bea3aeaedb`.

## Conferências

- Usei `validate-data` para revisar origem, unidades, denominador, subtotais e apresentação. Em cálculo independente com `csv.DictReader` e `Decimal` executado em `.venv/Scripts/python.exe -`, obtive 180 IDs exclusivos sem campos vazios, R$ 20.059,00 vendidos e ticket de R$ 111,44. Somei quantidade vezes preço unitário por grupo e reconciliei cada total com a base geral. Os nove pares de cidade e categoria têm ocorrências.
- Revisei o preparo, o JavaScript, a marcação, o CSS e o README. A tabela, os gráficos e os indicadores recebem o mesmo recorte. As barras partem da mesma origem e compartilham o máximo em cada seleção. O README define uma venda por ID, registra as duplicatas tratadas antes desta etapa e limita as conclusões a janeiro–março de 2026.
- Executei `.venv/Scripts/python.exe projeto-dashboard/testes/testar_dados.py`, com 5 de 5 testes aprovados. A suíte verifica os hashes das duas bases CSV, a correspondência de cada linha com o JSON e resultados numéricos conhecidos.
- A revisão pediu a conferência das nove células da tabela e das larguras renderizadas das barras. Antes do ajuste, seria possível trocar preço e pagamento, ou fixar todas as larguras em 50%, e ainda passar no teste. O tester acrescentou essas verificações e comunicou execução bem-sucedida no [relatório do tester](tester.md). A seleção vazia é exercitada com uma amostra controlada, porque os nove pares da base real são preenchidos.

## Problema e responsável

O navegador pediu `/favicon.ico` e o servidor retornou 404. Para reproduzir, abra a página HTTP em Edge com um perfil novo e consulte os acessos do servidor. O construtor deve declarar um ícone na página. O tester deve retirar a exceção dessa rota e repetir toda a suíte.
