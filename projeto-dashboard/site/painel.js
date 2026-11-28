"use strict";

const porId = (id) => document.getElementById(id);
const cidade = porId("cidade");
const categoria = porId("categoria");
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numero = new Intl.NumberFormat("pt-BR");
const comparar = new Intl.Collator("pt-BR").compare;

function formatarData(iso) {
  return iso.split("-").reverse().join("/");
}

function adicionarOpcoes(campo, dados) {
  const valores = [...new Set(dados.map((venda) => venda[campo.id]))].sort(comparar);
  for (const valor of valores) {
    campo.add(new Option(valor, valor));
  }
}

function agrupar(dados, chave) {
  const grupos = new Map();
  for (const venda of dados) {
    const grupo = venda[chave];
    grupos.set(grupo, (grupos.get(grupo) ?? 0) + venda.valor_venda_centavos);
  }
  return [...grupos].sort(([nomeA, valorA], [nomeB, valorB]) =>
    valorB - valorA || comparar(nomeA, nomeB));
}

function desenharGrafico(id, grupos, maximo) {
  const lista = porId(id);
  lista.replaceChildren();
  for (const [grupo, centavos] of grupos) {
    const linha = document.createElement("li");
    linha.dataset.grupo = grupo;
    linha.dataset.centavos = centavos;
    const rotulo = document.createElement("div");
    rotulo.className = "rotulo";
    const nome = document.createElement("span");
    nome.textContent = grupo;
    const valor = document.createElement("strong");
    valor.textContent = moeda.format(centavos / 100);
    rotulo.append(nome, valor);
    const trilho = document.createElement("div");
    trilho.className = "trilho";
    trilho.setAttribute("aria-hidden", "true");
    const barra = document.createElement("div");
    barra.className = "barra";
    barra.style.width = maximo ? `${100 * centavos / maximo}%` : "0%";
    trilho.append(barra);
    linha.append(rotulo, trilho);
    lista.append(linha);
  }
}

function preencherTabela(dados) {
  const linhas = document.createDocumentFragment();
  for (const venda of dados) {
    const linha = document.createElement("tr");
    linha.dataset.venda = venda.id_venda;
    const valores = [
      venda.id_venda, formatarData(venda.data), venda.cidade, venda.categoria, venda.produto,
      numero.format(venda.quantidade), moeda.format(venda.preco_unitario_centavos / 100),
      venda.forma_pagamento, moeda.format(venda.valor_venda_centavos / 100),
    ];
    for (const valor of valores) {
      linha.insertCell().textContent = valor;
    }
    linhas.append(linha);
  }
  porId("tabela").tBodies[0].replaceChildren(linhas);
}

function atualizar(dados) {
  const recorte = dados.filter((venda) =>
    (!cidade.value || venda.cidade === cidade.value) &&
    (!categoria.value || venda.categoria === categoria.value));
  const total = recorte.reduce((soma, venda) => soma + venda.valor_venda_centavos, 0);
  const quantidade = recorte.length;
  porId("total").textContent = moeda.format(total / 100);
  porId("vendas").textContent = numero.format(quantidade);
  porId("ticket").textContent = moeda.format(quantidade ? total / quantidade / 100 : 0);
  porId("vazio").hidden = quantidade > 0;
  porId("contagem").textContent = `${numero.format(quantidade)} de ${numero.format(dados.length)} vendas`;
  const categorias = agrupar(recorte, "categoria");
  const cidades = agrupar(recorte, "cidade");
  const maximo = Math.max(categorias[0]?.[1] ?? 0, cidades[0]?.[1] ?? 0);
  desenharGrafico("grafico-categoria", categorias, maximo);
  desenharGrafico("grafico-cidade", cidades, maximo);
  preencherTabela(recorte);
}

async function iniciar() {
  try {
    const resposta = await fetch("vendas.json");
    if (!resposta.ok) {
      throw new Error(`HTTP ${resposta.status}`);
    }
    const dados = await resposta.json();
    const datas = dados.map((venda) => venda.data).sort();
    porId("periodo").textContent = datas.length
      ? `${formatarData(datas[0])} a ${formatarData(datas.at(-1))}`
      : "Base sem registros";
    adicionarOpcoes(cidade, dados);
    adicionarOpcoes(categoria, dados);
    atualizar(dados);
    cidade.addEventListener("change", () => atualizar(dados));
    categoria.addEventListener("change", () => atualizar(dados));
    porId("limpar").addEventListener("click", () => {
      cidade.value = "";
      categoria.value = "";
      atualizar(dados);
    });
    cidade.disabled = false;
    categoria.disabled = false;
    porId("limpar").disabled = false;
  } catch (erro) {
    porId("periodo").textContent = "";
    porId("erro").textContent = "Não foi possível carregar as vendas. Abra o site pelo servidor HTTP local e recarregue a página.";
    porId("erro").hidden = false;
    console.error(erro);
  }
}

iniciar();
