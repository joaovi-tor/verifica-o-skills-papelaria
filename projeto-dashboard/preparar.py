"""Valida a base tratada e gera os dados usados pelo site."""

import json
from decimal import Decimal
from pathlib import Path

import pandas as pd


PROJETO = Path(__file__).resolve().parent
COLUNAS = [
    "id_venda", "data", "cidade", "categoria", "produto", "quantidade",
    "preco_unitario", "forma_pagamento", "valor_venda",
]


def em_centavos(valor):
    centavos = Decimal(valor) * 100
    if not centavos.is_finite() or centavos < 0 or centavos % 1:
        raise ValueError(f"Valor monetário inválido: {valor}")
    return int(centavos)


def preparar():
    vendas = pd.read_csv(
        PROJETO.parent / "papelaria_limpa.csv", dtype="string",
        encoding="utf-8-sig", keep_default_na=False,
    )
    if set(vendas.columns) != set(COLUNAS):
        raise ValueError("O CSV precisa conter as nove colunas da base tratada.")
    vendas = vendas[COLUNAS].apply(lambda coluna: coluna.str.strip())
    if vendas.empty or vendas.eq("").any().any():
        raise ValueError("O CSV precisa conter vendas com todos os campos preenchidos.")
    if vendas["id_venda"].duplicated().any():
        raise ValueError("O CSV contém identificadores de venda repetidos.")
    vendas["data"] = pd.to_datetime(vendas["data"], format="%Y-%m-%d").dt.strftime("%Y-%m-%d")
    if not vendas["quantidade"].str.fullmatch(r"[1-9][0-9]*").all():
        raise ValueError("A quantidade deve ser um inteiro positivo.")
    vendas["quantidade"] = vendas["quantidade"].astype("int64")
    vendas["preco_unitario_centavos"] = vendas.pop("preco_unitario").map(em_centavos)
    vendas["valor_venda_centavos"] = vendas.pop("valor_venda").map(em_centavos)
    calculado = vendas["quantidade"] * vendas["preco_unitario_centavos"]
    if not calculado.eq(vendas["valor_venda_centavos"]).all():
        raise ValueError("O valor da venda diverge da quantidade vezes o preço unitário.")
    saida = PROJETO / "site" / "vendas.json"
    saida.write_text(
        json.dumps(vendas.to_dict(orient="records"), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"{len(vendas)} vendas exportadas para {saida}")


if __name__ == "__main__":
    preparar()
