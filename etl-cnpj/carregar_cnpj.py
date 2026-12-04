#!/usr/bin/env python3
"""
Carrega a base aberta do CNPJ (Receita Federal) no Postgres do Buscador de Fornecedores IAgentics.

Uso típico (mensal, depois que a Receita publica o mês):
    pip install -r etl/requirements.txt
    export CNPJ_DATABASE_URL=postgres://usuario:senha@host:5432/cnpj
    python etl/carregar_cnpj.py --referencia 2026-11 --sancoes --ncm

O que faz:
  1. Baixa Cnaes, Municipios, Empresas0-9, Estabelecimentos0-9 e Simples do mês escolhido.
  2. Carrega SÓ estabelecimentos ativos (situação 02) em tabelas *_novo, com COPY.
  3. Cria índices e troca as tabelas numa transação (o site não fica fora do ar).
  4. Opcional: sanções CEIS/CNEP (Portal da Transparência), lista suja do MTE (CSV convertido) e tabela NCM.

Requisitos: ~30 GB de disco temporário para os zips e ~20 GB no Postgres. Leva de 1 a 3 horas.
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import io
import json
import os
import re
import sys
import unicodedata
import zipfile
from pathlib import Path

import psycopg
import requests

BASE_PADRAO = "https://arquivos.receitafederal.gov.br/dados/cnpj/dados_abertos_cnpj"
CHUNK = 1 << 20
csv.field_size_limit(10**8)


def log(msg: str) -> None:
    print(f"[{dt.datetime.now():%H:%M:%S}] {msg}", flush=True)


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", s.upper()).strip()


def baixar(url: str, destino: Path) -> Path:
    if destino.exists() and destino.stat().st_size > 0:
        log(f"já baixado: {destino.name}")
        return destino
    log(f"baixando {url}")
    with requests.get(url, stream=True, timeout=120) as r:
        r.raise_for_status()
        tmp = destino.with_suffix(".part")
        with open(tmp, "wb") as f:
            for parte in r.iter_content(CHUNK):
                f.write(parte)
        tmp.rename(destino)
    return destino


def linhas_zip(caminho: Path):
    """Lê o(s) CSV(s) de dentro do zip: separador ';', aspas '"', latin-1."""
    with zipfile.ZipFile(caminho) as z:
        for nome in z.namelist():
            with z.open(nome) as bruto:
                texto = io.TextIOWrapper(bruto, encoding="latin-1", newline="")
                yield from csv.reader(texto, delimiter=";", quotechar='"')


def data_iso(s: str) -> str | None:
    s = (s or "").strip()
    if len(s) == 8 and s.isdigit() and s != "00000000":
        try:
            return dt.date(int(s[:4]), int(s[4:6]), int(s[6:])).isoformat()
        except ValueError:
            return None
    return None


def limpa(s: str) -> str | None:
    s = (s or "").strip()
    return s or None


# --------------------------------------------------------------------------- tabelas

DDL_NOVO = {
    "cnae": "CREATE UNLOGGED TABLE cnae_novo (codigo text, descricao text)",
    "municipio": "CREATE UNLOGGED TABLE municipio_novo (codigo integer, nome text, nome_norm text)",
    "estabelecimento": """CREATE UNLOGGED TABLE estabelecimento_novo (
        cnpj text, cnpj_basico text, matriz boolean, nome_fantasia text, data_inicio date,
        cnae_principal text, cnaes_secundarios text[], uf text, municipio_codigo integer, telefone text, email text)""",
    "empresa": """CREATE UNLOGGED TABLE empresa_novo (
        cnpj_basico text, razao_social text, natureza_juridica smallint, capital_social numeric(18,2), porte text)""",
    "simples": "CREATE UNLOGGED TABLE simples_novo (cnpj_basico text, opcao_simples boolean, opcao_mei boolean)",
}

INDICES = {
    "cnae": ["ALTER TABLE {t} ADD PRIMARY KEY (codigo)"],
    "municipio": ["ALTER TABLE {t} ADD PRIMARY KEY (codigo)", "CREATE INDEX {t}_nome_norm ON {t} (nome_norm)"],
    "estabelecimento": [
        "ALTER TABLE {t} ADD PRIMARY KEY (cnpj)",
        "CREATE INDEX {t}_uf_cnae ON {t} (uf, cnae_principal)",
        "CREATE INDEX {t}_uf_cnaes_sec ON {t} USING gin (uf, cnaes_secundarios)",
        "CREATE INDEX IF NOT EXISTS {t}_basico ON {t} (cnpj_basico)",
    ],
    "empresa": ["ALTER TABLE {t} ADD PRIMARY KEY (cnpj_basico)"],
    "simples": ["ALTER TABLE {t} ADD PRIMARY KEY (cnpj_basico)"],
}


def preparar(con: psycopg.Connection) -> None:
    con.execute((Path(__file__).resolve().parent.parent / "db" / "schema.sql").read_text())
    for t, ddl in DDL_NOVO.items():
        con.execute(f"DROP TABLE IF EXISTS {t}_novo")
        con.execute(ddl)
    con.commit()


def carregar_cnae(con, pasta: Path, base: str) -> None:
    z = baixar(f"{base}/Cnaes.zip", pasta / "Cnaes.zip")
    with con.cursor().copy("COPY cnae_novo (codigo, descricao) FROM STDIN") as cp:
        for l in linhas_zip(z):
            if len(l) >= 2 and l[0].strip().isdigit():
                cp.write_row((l[0].strip().zfill(7), l[1].strip()))
    con.commit()
    log("CNAE carregado")


def nomes_ibge() -> dict[str, str]:
    """Nome normalizado -> nome com acentos (IBGE), para exibir 'Jundiaí' em vez de 'JUNDIAI'."""
    try:
        r = requests.get("https://servicodados.ibge.gov.br/api/v1/localidades/municipios", timeout=60)
        r.raise_for_status()
        return {norm(m["nome"]): m["nome"] for m in r.json()}
    except Exception as e:  # noqa: BLE001
        log(f"aviso: IBGE indisponível ({e}); nomes ficam sem acento")
        return {}


def carregar_municipios(con, pasta: Path, base: str) -> None:
    z = baixar(f"{base}/Municipios.zip", pasta / "Municipios.zip")
    acentos = nomes_ibge()
    with con.cursor().copy("COPY municipio_novo (codigo, nome, nome_norm) FROM STDIN") as cp:
        for l in linhas_zip(z):
            if len(l) >= 2 and l[0].strip().isdigit():
                n = norm(l[1])
                cp.write_row((int(l[0]), acentos.get(n, l[1].strip()), n))
    con.commit()
    log("municípios carregados")


def carregar_estabelecimentos(con, pasta: Path, base: str, ufs: set[str] | None) -> None:
    # Layout: 0 cnpj_basico 1 ordem 2 dv 3 matriz(1)/filial(2) 4 nome_fantasia 5 situacao 6 data_sit 7 motivo
    # 8 cidade_ext 9 pais 10 data_inicio 11 cnae_principal 12 cnaes_sec 13 tipo_logr 14 logr 15 num 16 compl
    # 17 bairro 18 cep 19 uf 20 municipio 21 ddd1 22 tel1 23 ddd2 24 tel2 25 ddd_fax 26 fax 27 email ...
    total = 0
    for i in range(10):
        z = baixar(f"{base}/Estabelecimentos{i}.zip", pasta / f"Estabelecimentos{i}.zip")
        with con.cursor().copy(
            "COPY estabelecimento_novo (cnpj, cnpj_basico, matriz, nome_fantasia, data_inicio, cnae_principal,"
            " cnaes_secundarios, uf, municipio_codigo, telefone, email) FROM STDIN"
        ) as cp:
            for l in linhas_zip(z):
                if len(l) < 28 or l[5].strip() != "02":       # só ATIVAS
                    continue
                uf = l[19].strip()
                if ufs and uf not in ufs:
                    continue
                sec = [c.strip().zfill(7) for c in l[12].split(",") if c.strip().isdigit()]
                tel = f"({l[21].strip()}) {l[22].strip()}" if l[21].strip() and l[22].strip() else None
                cp.write_row((
                    l[0] + l[1] + l[2], l[0], l[3].strip() == "1", limpa(l[4]), data_iso(l[10]),
                    l[11].strip().zfill(7), sec, uf, int(l[20]) if l[20].strip().isdigit() else None,
                    tel, limpa(l[27]),
                ))
                total += 1
        con.commit()
        log(f"Estabelecimentos{i}: {total:,} ativos até agora")


def carregar_empresas(con, pasta: Path, base: str) -> None:
    # Layout: 0 cnpj_basico 1 razao 2 natureza 3 qualif 4 capital (vírgula decimal) 5 porte 6 ente
    for i in range(10):
        z = baixar(f"{base}/Empresas{i}.zip", pasta / f"Empresas{i}.zip")
        with con.cursor().copy(
            "COPY empresa_novo (cnpj_basico, razao_social, natureza_juridica, capital_social, porte) FROM STDIN"
        ) as cp:
            for l in linhas_zip(z):
                if len(l) < 6:
                    continue
                try:
                    capital = float(l[4].replace(".", "").replace(",", ".")) if l[4].strip() else None
                except ValueError:
                    capital = None
                if capital is not None and capital > 9.9e15:
                    capital = None
                nat = int(l[2]) if l[2].strip().isdigit() else None
                cp.write_row((l[0], l[1].strip(), nat, capital, l[5].strip().zfill(2) if l[5].strip() else "00"))
        con.commit()
        log(f"Empresas{i} carregado")
    log("removendo empresas sem estabelecimento ativo")
    con.execute("CREATE INDEX IF NOT EXISTS estabelecimento_novo_basico ON estabelecimento_novo (cnpj_basico)")
    con.execute("DELETE FROM empresa_novo e WHERE NOT EXISTS (SELECT 1 FROM estabelecimento_novo s WHERE s.cnpj_basico = e.cnpj_basico)")
    con.commit()


def carregar_simples(con, pasta: Path, base: str) -> None:
    # Layout: 0 cnpj_basico 1 opcao_simples(S/N) 2 data_opcao 3 data_exclusao 4 opcao_mei 5..
    z = baixar(f"{base}/Simples.zip", pasta / "Simples.zip")
    with con.cursor().copy("COPY simples_novo (cnpj_basico, opcao_simples, opcao_mei) FROM STDIN") as cp:
        for l in linhas_zip(z):
            if len(l) >= 5 and (l[1] == "S" or l[4] == "S"):
                cp.write_row((l[0], l[1] == "S", l[4] == "S"))
    con.commit()
    con.execute("DELETE FROM simples_novo s WHERE NOT EXISTS (SELECT 1 FROM empresa_novo e WHERE e.cnpj_basico = s.cnpj_basico)")
    con.commit()
    log("Simples carregado")


def trocar_tabelas(con, referencia: str) -> None:
    log("criando índices (pode levar dezenas de minutos)")
    for t, cmds in INDICES.items():
        con.execute(f"ALTER TABLE {t}_novo SET LOGGED")
        for c in cmds:
            con.execute(c.format(t=f"{t}_novo"))
        con.commit()
        con.execute(f"ANALYZE {t}_novo")
        con.commit()
    log("trocando tabelas")
    with con.transaction():
        for t in INDICES:
            con.execute(f"DROP TABLE IF EXISTS {t} CASCADE")
            con.execute(f"ALTER TABLE {t}_novo RENAME TO {t}")
            # índices e PK herdam o sufixo _novo: renomeia para a próxima carga não colidir
            for (ix,) in con.execute("SELECT indexname FROM pg_indexes WHERE tablename = %s AND indexname LIKE %s",
                                     (t, f"{t}_novo%")).fetchall():
                con.execute(f'ALTER INDEX "{ix}" RENAME TO "{ix.replace(f"{t}_novo", t, 1)}"')
        con.execute(
            "INSERT INTO base_info (chave, valor) VALUES ('referencia', %s) "
            "ON CONFLICT (chave) DO UPDATE SET valor = excluded.valor", (referencia,))
        # cache de classificação depende da tabela CNAE: limpa quando a base muda
        con.execute("TRUNCATE cache_classificacao")
    log("base trocada")


# --------------------------------------------------------------------------- sanções e NCM

def _col(cab: list[str], *chaves: str) -> int | None:
    for i, c in enumerate(cab):
        n = norm(c)
        if all(k in n for k in chaves):
            return i
    return None


def carregar_sancoes_cgu(con, pasta: Path) -> None:
    """CEIS e CNEP completos do Portal da Transparência (arquivo diário)."""
    hoje = dt.date.today()
    con.execute("CREATE TEMP TABLE sancao_nova (LIKE sancao)")
    for cad in ("ceis", "cnep"):
        for atraso in range(0, 7):
            dia = (hoje - dt.timedelta(days=atraso)).strftime("%Y%m%d")
            try:
                z = baixar(f"https://portaldatransparencia.gov.br/download-de-dados/{cad}/{dia}", pasta / f"{cad}_{dia}.zip")
                break
            except requests.HTTPError:
                continue
        else:
            log(f"aviso: não achei arquivo do {cad.upper()} nos últimos 7 dias")
            continue
        it = linhas_zip(z)
        cab = next(it)
        i_doc = _col(cab, "CNPJ") or _col(cab, "CPF")
        i_tipo = _col(cab, "TIPO DE PESSOA")
        i_ini = _col(cab, "DATA INICIO")
        i_fim = _col(cab, "DATA FINAL") or _col(cab, "DATA FIM")
        i_org = _col(cab, "ORGAO SANCIONADOR")
        n = 0
        with con.cursor().copy("COPY sancao_nova (cnpj_basico, cadastro, orgao, inicio, fim) FROM STDIN") as cp:
            for l in it:
                if i_doc is None or len(l) <= i_doc:
                    continue
                if i_tipo is not None and l[i_tipo].strip().upper() not in ("J", "JURIDICA", "PESSOA JURIDICA"):
                    continue
                doc = re.sub(r"\D", "", l[i_doc])
                if len(doc) != 14:
                    continue
                def br(s):
                    m = re.match(r"(\d{2})/(\d{2})/(\d{4})", (s or "").strip())
                    return f"{m[3]}-{m[2]}-{m[1]}" if m else None
                cp.write_row((doc[:8], cad.upper(), l[i_org].strip() if i_org is not None else None,
                              br(l[i_ini]) if i_ini is not None else None, br(l[i_fim]) if i_fim is not None else None))
                n += 1
        log(f"{cad.upper()}: {n:,} sanções de PJ")
    with con.transaction():
        con.execute("DELETE FROM sancao WHERE cadastro IN ('CEIS', 'CNEP')")
        con.execute("INSERT INTO sancao SELECT * FROM sancao_nova")


def carregar_lista_suja(con, csv_path: Path) -> None:
    """Cadastro de Empregadores (MTE). Converta a planilha oficial para CSV com uma coluna de CPF/CNPJ."""
    with open(csv_path, encoding="utf-8-sig", newline="") as f:
        leitor = csv.reader(f, delimiter=";" if ";" in f.readline() else ",")
        f.seek(0)
        cab = next(leitor)
        i_doc = _col(cab, "CNPJ") or _col(cab, "CPF")
        if i_doc is None:
            sys.exit("CSV da lista suja precisa de uma coluna com CNPJ ou CPF/CNPJ")
        docs = {re.sub(r"\D", "", l[i_doc])[:8] for l in leitor if len(re.sub(r"\D", "", l[i_doc])) == 14}
    with con.transaction():
        con.execute("DELETE FROM sancao WHERE cadastro = 'Lista suja MTE'")
        with con.cursor().copy("COPY sancao (cnpj_basico, cadastro, orgao) FROM STDIN") as cp:
            for d in docs:
                cp.write_row((d, "Lista suja MTE", "Ministério do Trabalho e Emprego"))
    log(f"lista suja: {len(docs):,} empresas")


def carregar_ncm(con) -> None:
    url = "https://portalunico.siscomex.gov.br/classif/api/publico/nomenclatura/download/json"
    r = requests.get(url, timeout=120)
    r.raise_for_status()
    dados = r.json()
    itens = dados.get("Nomenclaturas") or dados.get("nomenclaturas") or []
    with con.transaction():
        con.execute("TRUNCATE ncm")
        with con.cursor().copy("COPY ncm (codigo, descricao) FROM STDIN") as cp:
            for it in itens:
                cod = re.sub(r"\D", "", it.get("Codigo", ""))
                if len(cod) == 8:
                    desc = re.sub(r"<[^>]+>", "", it.get("Descricao", "")).lstrip("- ").strip()
                    cp.write_row((cod, desc))
    log("tabela NCM carregada")


# --------------------------------------------------------------------------- main

def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--referencia", required=True, help="mês da base, AAAA-MM (pasta publicada pela Receita)")
    ap.add_argument("--base-url", default=os.environ.get("CNPJ_BASE_URL", BASE_PADRAO))
    ap.add_argument("--pasta", default="etl/dados", help="onde guardar os zips")
    ap.add_argument("--ufs", help="carregar só estas UFs, ex.: SP,MG,PR (para testes)")
    ap.add_argument("--sancoes", action="store_true", help="baixar CEIS e CNEP do Portal da Transparência")
    ap.add_argument("--lista-suja", type=Path, help="CSV do Cadastro de Empregadores (MTE)")
    ap.add_argument("--ncm", action="store_true", help="carregar a tabela NCM do Siscomex")
    ap.add_argument("--so-complementos", action="store_true", help="não recarrega a base CNPJ; só sanções/NCM")
    a = ap.parse_args()

    if not re.fullmatch(r"\d{4}-\d{2}", a.referencia):
        sys.exit("--referencia deve ser AAAA-MM")
    url_mes = f"{a.base_url.rstrip('/')}/{a.referencia}"
    pasta = Path(a.pasta) / a.referencia
    pasta.mkdir(parents=True, exist_ok=True)
    ufs = {u.strip().upper() for u in a.ufs.split(",")} if a.ufs else None

    with psycopg.connect(os.environ["CNPJ_DATABASE_URL"]) as con:
        if not a.so_complementos:
            preparar(con)
            carregar_cnae(con, pasta, url_mes)
            carregar_municipios(con, pasta, url_mes)
            carregar_estabelecimentos(con, pasta, url_mes, ufs)
            carregar_empresas(con, pasta, url_mes)
            carregar_simples(con, pasta, url_mes)
            trocar_tabelas(con, a.referencia)
        else:
            con.execute((Path(__file__).resolve().parent.parent / "db" / "schema.sql").read_text())
            con.commit()
        if a.sancoes:
            carregar_sancoes_cgu(con, pasta)
        if a.lista_suja:
            carregar_lista_suja(con, a.lista_suja)
        if a.ncm:
            carregar_ncm(con)
    log("pronto")


if __name__ == "__main__":
    main()
