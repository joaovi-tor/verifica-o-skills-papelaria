from pathlib import Path

import matplotlib
matplotlib.use("Agg")

import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter
import pandas as pd

PASTA = Path(__file__).resolve().parent


def reais(valor, casas=2):
    numero = f"{valor:,.{casas}f}".replace(",", "_").replace(".", ",").replace("_", ".")
    return f"R$ {numero}"


def salvar_grafico(totais, titulo, arquivo, limite):
    figura, eixo = plt.subplots(figsize=(8, 4.5), layout="constrained")
    barras = eixo.barh(totais.index, totais.values, color="#167069", height=0.56)
    eixo.invert_yaxis()
    eixo.set_xlim(0, limite)
    eixo.set_title(titulo, loc="left", fontsize=17, fontweight="bold", pad=16)
    eixo.set_xlabel("Valor total vendido (R$)")
    eixo.xaxis.set_major_formatter(FuncFormatter(lambda valor, _: reais(valor, 0)))
    eixo.bar_label(barras, labels=[reais(valor) for valor in totais], padding=7)
    eixo.set_axisbelow(True)
    eixo.grid(axis="x", color="#dce5e5")
    eixo.spines[["top", "right", "left"]].set_visible(False)
    eixo.tick_params(axis="y", length=0, pad=8)
    figura.savefig(PASTA / arquivo, dpi=180, facecolor="white")
    plt.close(figura)


def main():
    vendas = pd.read_csv(PASTA / "papelaria_limpa.csv", encoding="utf-8-sig")
    categorias = vendas.groupby("categoria")["valor_venda"].sum().sort_values(ascending=False)
    cidades = vendas.groupby("cidade")["valor_venda"].sum().sort_values(ascending=False)
    limite = max(categorias.max(), cidades.max()) * 1.25
    salvar_grafico(categorias, "Valor total vendido por categoria", "categorias.png", limite)
    salvar_grafico(cidades, "Valor total vendido por cidade", "cidades.png", limite)
    print(categorias.to_string())
    print(cidades.to_string())


if __name__ == "__main__":
    main()
