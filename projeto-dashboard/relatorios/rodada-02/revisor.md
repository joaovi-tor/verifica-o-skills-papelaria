# Revisão · rodada 02

**Status APROVADO.** A análise pode ser compartilhada como descrição das vendas registradas de janeiro a março de 2026. Nenhuma verificação obrigatória ficou pendente.

## Versão examinada

`Get-FileHash` confirmou todos os SHA-256 da tabela do [tester](tester.md) para o preparo, o README, os cinco arquivos do site e os três scripts de teste. Os hashes dos seis arquivos de produto listados pelo [construtor](construtor.md) coincidem com a mesma versão. O HTML tem SHA-256 `4b0d6ac3e17dc4ae05a1a6d6b5c5d9fcb92afc75fe064204c5d77140cf1ee0a9`.

## Revisão e evidências

- Apliquei `validate-data` à metodologia, aos indicadores e aos gráficos. O recálculo independente da [rodada 01](../rodada-01/revisor.md) vale para esta versão. O JSON, o preparo e o JavaScript continuam com os mesmos hashes. O recorte completo contém 180 vendas e R$ 20.059,00 vendidos, com ticket médio de R$ 111,44. Os dois agrupamentos somam o mesmo valor vendido. A página mostra o período e o README explica a relação entre venda, unidades e ticket.
- Conferi que o novo ícone PNG existe e é declarado por caminho relativo. Revisei a verificação de HTTP 200 para o ícone e a checagem de erros em todos os acessos. A execução do tester está registrada com 24 verificações no Edge, incluindo as nove células de cada venda, a escala real dos gráficos, seleção isolada e combinada, resultado vazio, limpeza, teclado e duas larguras de tela.
- Executei novamente `.venv/Scripts/python.exe projeto-dashboard/testes/testar_dados.py` sobre a versão final. Os 6 testes passaram. Revisei também o teste novo, que usa cópias temporárias para comprovar a reprodução byte a byte do JSON e a rejeição de ID duplicado e cidade vazia.
- `git diff --name-only` retornou saída vazia. Comparei com as leituras iniciais os SHA-256 de `categorias.png`, `cidades.png`, `graficos.py`, `resumo.md` e `verificacao.md`. Os cinco coincidiram. Os dois CSVs foram conferidos pelos testes.

## Pendências

O defeito HTTP da primeira rodada foi corrigido e a suíte final confirmou o carregamento. Nenhum problema precisa voltar ao construtor ou ao tester.
