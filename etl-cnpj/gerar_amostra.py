#!/usr/bin/env python3
"""
Gera uma AMOSTRA FICTÍCIA no mesmo formato dos arquivos da Receita (zips com CSV ';' latin-1),
para testar o ETL e o buscador sem baixar 30 GB.

    python etl/gerar_amostra.py --saida /tmp/amostra/2026-11
    python -m http.server 8099 --directory /tmp/amostra &
    python etl/carregar_cnpj.py --referencia 2026-11 --base-url http://localhost:8099
"""
import argparse
import csv
import io
import random
import zipfile
from pathlib import Path

CNAES = [
    ("2599399", "Fabricação de outros produtos de metal não especificados anteriormente"),
    ("4672900", "Comércio atacadista de ferragens e ferramentas"),
    ("4689399", "Comércio atacadista especializado em outros produtos intermediários não especificados anteriormente"),
    ("8121400", "Limpeza em prédios e em domicílios"),
    ("4711302", "Comércio varejista de mercadorias em geral, com predominância de produtos alimentícios - supermercados"),
]
MUNICIPIOS = [(9001, "JUNDIAI"), (9002, "CAMPINAS"), (9003, "SAO PAULO"), (9004, "BELO HORIZONTE")]
UF_MUN = {9001: "SP", 9002: "SP", 9003: "SP", 9004: "MG"}


def gravar_zip(caminho: Path, linhas: list[list[str]]) -> None:
    buf = io.StringIO()
    csv.writer(buf, delimiter=";", quotechar='"', quoting=csv.QUOTE_ALL, lineterminator="\n").writerows(linhas)
    with zipfile.ZipFile(caminho, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(caminho.stem + ".CSV", buf.getvalue().encode("latin-1"))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--saida", required=True)
    ap.add_argument("--n", type=int, default=400)
    a = ap.parse_args()
    out = Path(a.saida)
    out.mkdir(parents=True, exist_ok=True)
    rnd = random.Random(42)

    gravar_zip(out / "Cnaes.zip", [list(c) for c in CNAES])
    gravar_zip(out / "Municipios.zip", [[str(c), n] for c, n in MUNICIPIOS])

    emp, est, simp = [], [], []
    for i in range(a.n):
        basico = f"9{i:07d}"
        porte = rnd.choice(["01", "03", "05", "05"])
        natureza = "2135" if porte == "01" and rnd.random() < 0.5 else "2062"
        capital = f"{rnd.randint(1, 5000) * 1000},00"
        emp.append([basico, f"EMPRESA FICTICIA {i} LTDA", natureza, "49", capital, porte, ""])
        cnae = rnd.choice(CNAES)[0]
        sec = ",".join(rnd.sample([c for c, _ in CNAES if c != cnae], 2))
        mun = rnd.choice(MUNICIPIOS)[0]
        situacao = "02" if rnd.random() < 0.85 else "08"
        ano = rnd.randint(1990, 2025)
        est.append([basico, "0001", f"{i % 100:02d}", "1", f"FICTICIA {i}", situacao, "20200101", "00", "", "",
                    f"{ano}0315", cnae, sec, "RUA", "DAS FLORES", str(i), "", "CENTRO", "13200000", UF_MUN[mun], str(mun),
                    "11", f"4000{i:04d}", "", "", "", "", f"contato{i}@exemplo.com.br", "", ""])
        if porte in ("01", "03"):
            simp.append([basico, "S", "20190101", "00000000", "S" if natureza == "2135" else "N", "", ""])

    gravar_zip(out / "Empresas0.zip", emp)
    gravar_zip(out / "Estabelecimentos0.zip", est)
    for k in range(1, 10):
        gravar_zip(out / f"Empresas{k}.zip", [])
        gravar_zip(out / f"Estabelecimentos{k}.zip", [])
    gravar_zip(out / "Simples.zip", simp)
    print(f"amostra com {a.n} empresas em {out}")


if __name__ == "__main__":
    main()
