# Construção · rodada 02

**Status do construtor** **APROVADO**. A execução final da suíte de interface pelo tester fica **PENDENTE** nesta etapa.

## Versão examinada

SHA-256 dos arquivos da entrega.

| Arquivo | SHA-256 |
|---|---|
| `preparar.py` | `585c2f8985a23853e5378f6c8003cf2b61c0c01e4da8ac30db5da0b0127a46fd` |
| `site/estilo.css` | `1fd86829a46fe3432f3b990fb35ea0c2f5e1be1d1caf569e433e1dc1407a104f` |
| `site/index.html` | `4b0d6ac3e17dc4ae05a1a6d6b5c5d9fcb92afc75fe064204c5d77140cf1ee0a9` |
| `site/favicon.png` | `34d5781a646eafc0a43e0a7f57f144823d708d33882a99ace37adbf14a97c3e8` |
| `site/painel.js` | `87c8cb4e970c97229871b42df802dadd7d36953792d51d816d87c4368480d8a1` |
| `site/vendas.json` | `43e6e0ebea401e2fad38669b0e3845bd53c9dd7f80bc2bf5a6fbc61076920e98` |

## Alteração

Os relatórios de teste e revisão da rodada 01 registraram HTTP 404 na solicitação automática de `/favicon.ico`. Acrescentei `site/favicon.png`, um ícone com três barras, e declarei seu caminho relativo no HTML.

## Comandos e evidências

- `.venv/Scripts/python.exe projeto-dashboard/testes/testar_dados.py` retornou 6 de 6 testes aprovados, incluindo a reprodução do preparo em cópias e os hashes dos dois CSVs.
- `Get-FileHash projeto-dashboard/site/index.html, projeto-dashboard/site/favicon.png` gerou os hashes da tabela.
- Conferi com `Get-Content projeto-dashboard/site/index.html -Raw` e `[IO.File]::ReadAllBytes()` no PowerShell que o HTML declara o arquivo e que o arquivo contém a assinatura binária PNG.

## Pendência e responsável

O tester deve repetir a navegação HTTP sem exceções para confirmar que o navegador carrega o ícone e que todos os testes passam na versão corrigida.
