import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ate, usarNavegador } from "./navegador.mjs";

const pasta = fileURLToPath(new URL("../site", import.meta.url));
const dados = JSON.parse(await readFile(resolve(pasta, "vendas.json"), "utf8"));
const fixture = dados.filter(linha =>
  (linha.cidade === "Santos" && linha.categoria === "Livros") ||
  (linha.cidade === "Campinas" && linha.categoria === "Acessórios")
);
const tipos = {
  ".html": "text/html", ".css": "text/css", ".js": "application/javascript",
  ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
};
const acessos = [];
const servidor = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const usaFixture = url.pathname.startsWith("/amostra/");
  const caminho = url.pathname.slice(usaFixture ? "/amostra/".length : 1);
  const arquivo = resolve(pasta, caminho || "index.html");
  try {
    assert(arquivo.startsWith(pasta + sep), "Caminho fora do site");
    const resposta = usaFixture && caminho === "vendas.json"
      ? JSON.stringify(fixture)
      : await readFile(arquivo);
    res.writeHead(200, { "Content-Type": tipos[extname(arquivo)] || "application/octet-stream" });
    res.end(resposta);
  } catch {
    res.writeHead(404).end();
  }
  acessos.push([url.pathname, res.statusCode]);
});

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatar = centavos => moeda.format(centavos / 100).replace(/\s+/g, " ");
const somar = linhas => linhas.reduce((total, linha) => total + linha.valor_venda_centavos, 0);
function grupos(linhas, campo) {
  const nomes = [...new Set(linhas.map(linha => linha[campo]))].sort();
  return Object.fromEntries(nomes.map(nome => [
    nome, somar(linhas.filter(linha => linha[campo] === nome)),
  ]));
}

await new Promise((resolve, reject) => {
  servidor.once("error", reject);
  servidor.listen(0, "127.0.0.1", resolve);
});
const endereco = `http://127.0.0.1:${servidor.address().port}`;

try {
  await usarNavegador(async ({ enviar, avaliar, eventos }) => {
    async function abrir(caminho, quantidade) {
      await enviar("Page.navigate", { url: endereco + caminho });
      await ate(() => avaliar(`location.pathname === ${JSON.stringify(caminho)} &&
        document.querySelectorAll("#tabela tbody tr[data-venda]").length === ${quantidade}`),
      `A tabela em ${caminho} não apresentou ${quantidade} linhas`);
    }

    async function conferir(linhas, descricao) {
      const render = await avaliar(`(() => {
        const texto = elemento => elemento.innerText.replace(/\\s+/g, " ").trim();
        const grafico = id => Array.from(document.querySelectorAll(id + " li[data-grupo][data-centavos]"), li => {
          const barra = li.querySelector(".barra").getBoundingClientRect();
          const trilho = li.querySelector(".trilho").getBoundingClientRect();
          return [li.dataset.grupo, Number(li.dataset.centavos), texto(li), barra.width, barra.height, trilho.width];
        });
        return {
          total: texto(document.querySelector("#total")),
          vendas: texto(document.querySelector("#vendas")),
          ticket: texto(document.querySelector("#ticket")),
          cidades: grafico("#grafico-cidade"),
          categorias: grafico("#grafico-categoria"),
          tabela: Array.from(document.querySelectorAll("#tabela tbody tr[data-venda]"),
            tr => [tr.dataset.venda, Array.from(tr.cells, texto)]),
          vazio: !document.querySelector("#vazio").hidden,
          pagina: texto(document.body),
        };
      })()`);
      assert.equal(render.total, formatar(somar(linhas)), descricao);
      assert.equal(render.vendas, String(linhas.length), descricao);
      assert.equal(render.ticket, formatar(linhas.length ? somar(linhas) / linhas.length : 0), descricao);
      const agrupamentos = [grupos(linhas, "categoria"), grupos(linhas, "cidade")];
      const maximo = Math.max(0, ...agrupamentos.flatMap(Object.values));
      for (const [barras, esperados] of [[render.categorias, agrupamentos[0]], [render.cidades, agrupamentos[1]]]) {
        assert.deepEqual(Object.fromEntries(barras.map(([nome, valor]) => [nome, valor])), esperados);
        assert.equal(new Set(barras.map(([nome]) => nome)).size, barras.length);
        for (const [nome, valor, texto, largura, altura, trilho] of barras) {
          assert(texto.includes(nome) && texto.includes(formatar(valor)), texto);
          assert(altura > 0 && trilho > 0, `Barra invisível: ${nome}`);
          assert(Math.abs(trilho * valor / maximo - largura) < 1, `Barra fora de escala: ${nome}`);
        }
      }
      assert.deepEqual(render.tabela.map(([id]) => id).sort(), linhas.map(linha => linha.id_venda).sort());
      const esperadas = new Map(linhas.map(linha => [linha.id_venda, linha]));
      for (const [id, celulas] of render.tabela) {
        const linha = esperadas.get(id);
        const data = `${linha.data.slice(8)}/${linha.data.slice(5, 7)}/${linha.data.slice(0, 4)}`;
        assert.deepEqual(celulas, [
          id, data, linha.cidade, linha.categoria, linha.produto,
          linha.quantidade.toLocaleString("pt-BR"), formatar(linha.preco_unitario_centavos),
          linha.forma_pagamento, formatar(linha.valor_venda_centavos),
        ], id);
      }
      assert.equal(render.vazio, linhas.length === 0);
      if (!linhas.length) assert.match(render.pagina, /nenhum|nenhuma|sem resultados/i);
      assert.doesNotMatch(render.pagina, /\b(?:NaN|Infinity|undefined)\b/);
      console.log(`OK ${descricao}`);
    }

    async function alterar(id, valor) {
      await avaliar(`(() => {
        const select = document.getElementById(${JSON.stringify(id)});
        select.value = ${JSON.stringify(valor)};
        select.dispatchEvent(new Event("change", { bubbles: true }));
      })()`);
    }
    async function configurar(cidade, categoria) {
      await alterar("cidade", cidade);
      await alterar("categoria", categoria);
    }
    async function tecla(key) {
      const numeros = { Tab: 9, ArrowDown: 40, Enter: 13 };
      for (const type of ["keyDown", "keyUp"]) {
        await enviar("Input.dispatchKeyEvent", {
          type, key, code: key, windowsVirtualKeyCode: numeros[key],
          ...(key === "Enter" && type === "keyDown" ? { text: "\r", unmodifiedText: "\r" } : {}),
        });
      }
    }
    async function tabAte(id) {
      for (let i = 0; i < 12; i += 1) {
        if (await avaliar("document.activeElement.id") === id) return;
        await tecla("Tab");
      }
      assert.fail(`Tab não chegou a ${id}`);
    }
    async function verificarTela(largura, altura) {
      await enviar("Emulation.setDeviceMetricsOverride", {
        width: largura, height: altura, deviceScaleFactor: 1, mobile: false,
      });
      assert(await avaliar(`document.documentElement.scrollWidth <= ${largura}`),
        `A página inteira transbordou na largura ${largura}`);
      const controles = await avaliar(`["#cidade", "#categoria", "#limpar"].map(id => {
        const campo = document.querySelector(id);
        const dimensoes = campo.getBoundingClientRect();
        return [dimensoes.left, dimensoes.right, dimensoes.height, parseFloat(getComputedStyle(campo).fontSize)];
      })`);
      for (const [esquerda, direita, alturaCampo, fonte] of controles) {
        assert(esquerda >= 0 && direita <= largura && alturaCampo >= 30 && fonte >= 14);
      }
      assert(await avaliar(`Array.from(document.querySelectorAll("h1, h2, label, li[data-grupo]")).every(
        el => el.getBoundingClientRect().width > 0 && parseFloat(getComputedStyle(el).fontSize) >= 12)`));
      console.log(`OK tela de ${largura} × ${altura}`);
    }

    await abrir("/", dados.length);
    await conferir(dados, "HTTP, indicadores, gráficos e tabela da base completa");
    await verificarTela(1440, 900);
    await verificarTela(375, 812);
    await tabAte("cidade");
    await tecla("ArrowDown");
    const cidadeTeclado = await avaliar('document.querySelector("#cidade").value');
    assert(cidadeTeclado, "A seta seleciona uma cidade");
    await conferir(dados.filter(linha => linha.cidade === cidadeTeclado), "seleção de cidade por teclado");
    await tabAte("categoria");
    await tecla("ArrowDown");
    const categoriaTeclado = await avaliar('document.querySelector("#categoria").value');
    assert(categoriaTeclado, "A seta seleciona uma categoria");
    await conferir(dados.filter(linha =>
      linha.cidade === cidadeTeclado && linha.categoria === categoriaTeclado), "seleção combinada por teclado");
    await tabAte("limpar");
    await tecla("Enter");
    await conferir(dados, "limpeza pelo botão, acionado com Enter");

    for (const cidade of Object.keys(grupos(dados, "cidade"))) {
      await configurar(cidade, "");
      await conferir(dados.filter(linha => linha.cidade === cidade), `filtro isolado: ${cidade}`);
      for (const categoria of Object.keys(grupos(dados, "categoria"))) {
        await configurar(cidade, categoria);
        await conferir(dados.filter(linha =>
          linha.cidade === cidade && linha.categoria === categoria), `cruzamento: ${cidade} / ${categoria}`);
      }
    }
    for (const categoria of Object.keys(grupos(dados, "categoria"))) {
      await configurar("", categoria);
      await conferir(dados.filter(linha => linha.categoria === categoria), `filtro isolado: ${categoria}`);
    }

    await abrir("/amostra/", fixture.length);
    await configurar("Santos", "Acessórios");
    await conferir([], "resultado vazio na amostra HTTP com pares ausentes");
    await avaliar('document.querySelector("#limpar").click()');
    await conferir(fixture, "botão limpa seleção vazia");
    assert(acessos.some(([rota, status]) => rota === "/vendas.json" && status === 200));
    assert(acessos.some(([rota, status]) => rota === "/amostra/vendas.json" && status === 200));
    await ate(() => acessos.some(([rota, status]) => rota === "/favicon.png" && status === 200),
      "O navegador não carregou o favicon declarado");
    assert.deepEqual(acessos.filter(([, status]) => status >= 400), []);
    assert.deepEqual(eventos.filter(evento => evento.method === "Runtime.exceptionThrown"), []);
    assert.deepEqual(eventos.filter(evento => evento.method === "Runtime.consoleAPICalled" && evento.params.type === "error"), []);
    console.log("OK arquivos HTTP carregados e sem erros de JavaScript");
  });
} finally {
  await new Promise(resolve => servidor.close(resolve));
}
