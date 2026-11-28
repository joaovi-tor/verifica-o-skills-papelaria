# Dashboard de vendas da papelaria

No VS Code, abra a pasta `multiagentes` e use o terminal PowerShell.

## Preparar os dados

```powershell
.venv\Scripts\python.exe projeto-dashboard\preparar.py
```

O preparo usa Python com pandas. Se a pasta `.venv` estiver ausente, crie-a com `py -m venv .venv` e instale pandas com `.venv\Scripts\python.exe -m pip install pandas`.

## Abrir o dashboard

```powershell
.venv\Scripts\python.exe -m http.server 8000 --bind 127.0.0.1 --directory projeto-dashboard\site
```

Abra [o dashboard em localhost](http://127.0.0.1:8000/) no navegador. Use **Ctrl+C** no terminal para encerrar o servidor. A pasta publicável em hospedagem estática é `projeto-dashboard/site/`.

## Executar os testes

```powershell
.venv\Scripts\python.exe projeto-dashboard\testes\testar_dados.py
node projeto-dashboard\testes\testar_site.mjs
```

O teste do site usa Node.js 22 ou mais recente e Microsoft Edge ou Google Chrome instalado.

## Como ler os números

Cada linha de `papelaria_limpa.csv` representa uma venda, identificada por `id_venda`. A quantidade na tabela representa unidades da venda. O valor vendido é a soma de quantidade vezes preço unitário. O ticket médio é esse valor dividido pela quantidade de vendas com os filtros atuais. Sem vendas, o painel mostra zero nos três indicadores e avisa que o filtro está vazio. Os valores exibidos usam reais e duas casas decimais.

O preparo usa o CSV tratado da atividade anterior. Valida preenchimento, identificadores únicos, datas, quantidades inteiras positivas e o cálculo do valor por linha. Apara espaços nas extremidades e exporta preços e valores em centavos inteiros. Se houver identificadores repetidos, o preparo interrompe e pede correção na origem. A atividade anterior removeu apenas duas cópias exatas, padronizou cidade e categoria e marcou quatro pagamentos ausentes como “Não informado”.

Os resultados descrevem os registros de janeiro a março de 2026. A base tem preço e quantidade, permitindo medir valor vendido. Para calcular lucro, seriam necessários custos e despesas. O significado de “Não informado” é ausência do registro de pagamento.
