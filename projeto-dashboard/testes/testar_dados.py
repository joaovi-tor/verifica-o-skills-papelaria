"""Conferência independente com csv, Decimal e unittest da biblioteca padrão."""

import csv
import hashlib
import json
import os
import shutil
import subprocess
import sys
import unittest
from collections import Counter
from datetime import date
from decimal import Decimal
from pathlib import Path
from uuid import uuid4

PROJETO = Path(__file__).resolve().parents[1]
RAIZ = PROJETO.parent
FONTE = RAIZ / "papelaria_limpa.csv"
TEXTOS = ("id_venda", "data", "cidade", "categoria", "produto", "forma_pagamento")
CAMPOS = set(TEXTOS) | {"quantidade", "preco_unitario", "valor_venda"}


def centavos(valor):
    return int(Decimal(valor) * 100)


def resumir(linhas, coluna):
    grupos = Counter()
    for linha in linhas:
        grupos[linha[coluna]] += linha["valor_venda_centavos"]
    return dict(grupos)


class Dados(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with FONTE.open(encoding="utf-8-sig", newline="") as arquivo:
            leitor = csv.DictReader(arquivo)
            cls.campos = leitor.fieldnames
            cls.fonte = list(leitor)
        cls.exportacao = json.loads((PROJETO / "site/vendas.json").read_text(encoding="utf-8"))

    def test_originais_preservados(self):
        hashes = {
            "papelaria_limpa.csv": "543c97179ced2ce2c6bfdeca0693d19bc1bd4ba78a7bed7eac7a33c7f1dd9930",
            ".agents/vendas_papelaria.csv": "bf95b7609e30eb7e3e6a30cfc16e43d9fb5bdfc48a410e49148cceb92e2494ff",
        }
        for caminho, esperado in hashes.items():
            self.assertEqual(hashlib.sha256((RAIZ / caminho).read_bytes()).hexdigest(), esperado)

    def test_colunas_tipos_ausencias_e_duplicatas(self):
        self.assertEqual(set(self.campos), CAMPOS)
        self.assertEqual(len(self.fonte), 180)
        self.assertEqual(len({linha["id_venda"] for linha in self.fonte}), 180)
        self.assertEqual(len(self.exportacao), 180)
        self.assertEqual(len({linha["id_venda"] for linha in self.exportacao}), 180)
        for linha in self.exportacao:
            self.assertEqual(set(linha), set(TEXTOS) | {
                "quantidade", "preco_unitario_centavos", "valor_venda_centavos",
            })
            for campo in TEXTOS:
                self.assertIsInstance(linha[campo], str)
                self.assertTrue(linha[campo].strip(), (linha["id_venda"], campo))
            self.assertEqual(date.fromisoformat(linha["data"]).isoformat(), linha["data"])
            for campo in ("quantidade", "preco_unitario_centavos", "valor_venda_centavos"):
                self.assertIs(type(linha[campo]), int)
                self.assertGreater(linha[campo], 0)

    def test_registros_reconciliados_com_fonte(self):
        esperados = {}
        for origem in self.fonte:
            quantidade = int(origem["quantidade"])
            preco = centavos(origem["preco_unitario"])
            valor = quantidade * preco
            self.assertEqual(valor, centavos(origem["valor_venda"]))
            esperados[origem["id_venda"]] = {
                **{campo: origem[campo] for campo in TEXTOS},
                "quantidade": quantidade,
                "preco_unitario_centavos": preco,
                "valor_venda_centavos": valor,
            }
        self.assertEqual({linha["id_venda"]: linha for linha in self.exportacao}, esperados)

    def test_totais_e_agrupamentos_conhecidos(self):
        total = sum(linha["valor_venda_centavos"] for linha in self.exportacao)
        self.assertEqual(total, 2_005_900)
        self.assertEqual(sum(linha["quantidade"] for linha in self.exportacao), 548)
        self.assertEqual(round(Decimal(total) / len(self.exportacao)), 11_144)
        self.assertEqual(resumir(self.exportacao, "categoria"), {
            "Acessórios": 1_051_700, "Livros": 743_800, "Papelaria": 210_400,
        })
        self.assertEqual(resumir(self.exportacao, "cidade"), {
            "Campinas": 857_800, "Santos": 693_750, "Sorocaba": 454_350,
        })

    def test_exemplo_fornecido_manualmente(self):
        exemplo = [
            {"cidade": "Santos", "categoria": "Livros", "valor_venda_centavos": 120},
            {"cidade": "Santos", "categoria": "Papelaria", "valor_venda_centavos": 80},
            {"cidade": "Campinas", "categoria": "Livros", "valor_venda_centavos": 100},
        ]
        self.assertEqual(resumir(exemplo, "cidade"), {"Santos": 200, "Campinas": 100})
        self.assertEqual(resumir(exemplo, "categoria"), {"Livros": 220, "Papelaria": 80})
        self.assertEqual(sum(linha["valor_venda_centavos"] for linha in exemplo) / len(exemplo), 100)

    def test_preparo_reproduzivel_e_validacao_em_copias(self):
        base = PROJETO / f"testar-papelaria-{uuid4().hex}"
        projeto = base / "projeto-dashboard"
        script = projeto / "preparar.py"
        csv_local = base / FONTE.name
        saida = projeto / "site/vendas.json"
        base.mkdir()
        try:
            (projeto / "site").mkdir(parents=True)
            shutil.copyfile(PROJETO / "preparar.py", script)

            def executar_preparo():
                return subprocess.run(
                    [sys.executable, str(script)], cwd=base, capture_output=True,
                    env={**os.environ, "PYTHONUTF8": "1"},
                    encoding="utf-8", timeout=30,
                )

            shutil.copyfile(FONTE, csv_local)
            processo = executar_preparo()
            self.assertEqual(processo.returncode, 0, processo.stderr)
            self.assertEqual(saida.read_bytes(), (PROJETO / "site/vendas.json").read_bytes())
            saida.unlink()

            cenarios = [
                ("id repetido", [self.fonte[0], self.fonte[0]], "identificadores de venda repetidos"),
                ("campo ausente", [{**self.fonte[0], "cidade": ""}], "todos os campos preenchidos"),
            ]
            for nome, linhas, mensagem in cenarios:
                with self.subTest(nome=nome):
                    with csv_local.open("w", encoding="utf-8-sig", newline="") as arquivo:
                        gravador = csv.DictWriter(arquivo, fieldnames=self.campos)
                        gravador.writeheader()
                        gravador.writerows(linhas)
                    processo = executar_preparo()
                    self.assertNotEqual(processo.returncode, 0)
                    self.assertIn(mensagem, processo.stderr)
                    self.assertFalse(saida.exists())
        finally:
            for arquivo in (saida, script, csv_local):
                arquivo.unlink(missing_ok=True)
            for pasta in (saida.parent, projeto, base):
                if pasta.is_dir():
                    pasta.rmdir()


if __name__ == "__main__":
    unittest.main(verbosity=2)
