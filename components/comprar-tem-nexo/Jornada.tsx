"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent } from "react";
import { alcadaDe, CRITERIOS, posicoes, reais, resumir, type Campo, type Criterio } from "@/lib/comprar-tem-nexo/motor";
import { comprarTemNexo } from "@/lib/comprar-tem-nexo/textos";
import { menosMovimento, tremer, useDesliza } from "@/lib/movimento";
import { Caneta } from "./Caneta";
import { Cena, Titulo } from "./Cena";
import { assinar, escolher, useCompra, vencedora } from "./estado";
import s from "./jornada.module.css";

const t = comprarTemNexo;
const varia = (v: Record<string, string | number>) => v as CSSProperties;

export type LogoErp = { nome: string; src: string; w: number; h: number };

/** Do pedido à ordem de compra, dentro do Nexo. A mesma compra atravessa as
 *  cinco etapas, e a linha no pé da tela guarda tudo o que já foi decidido. */
export function Jornada({ erps }: { erps: readonly LogoErp[] }) {
  return (
    <div className={s.jornada}>
      <Triar />
      <Cotar />
      <Comparar />
      <Aprovar />
      <Comprar erps={erps} />
      <Linha />
    </div>
  );
}

/* ---------- 1. a triagem: a frase vira campos ---------- */

const ORDEM: Campo[] = ["quantidade", "item", "para", "prazo"];

function Triar() {
  const { sim } = useCompra();
  const { texto, leitura, item, quantidade } = sim;

  /* A frase cortada nos trechos que a triagem reconheceu. */
  const partes: { texto: string; campo?: Campo }[] = [];
  let fim = 0;
  for (const m of leitura.marcas) {
    if (m.ini > fim) partes.push({ texto: texto.slice(fim, m.ini) });
    partes.push({ texto: texto.slice(m.ini, m.fim), campo: m.campo });
    fim = m.fim;
  }
  if (fim < texto.length) partes.push({ texto: texto.slice(fim) });

  const campos = [
    { rotulo: t.triar.campos.item, valor: item.nome, i: 1 },
    { rotulo: t.triar.campos.para, valor: leitura.para, i: 2 },
    { rotulo: t.triar.campos.prazo, valor: leitura.prazo, i: 3 },
    { rotulo: t.triar.campos.categoria, valor: item.categoria, i: 4 },
  ];

  return (
    <Cena id="triar" className={`${s.etapa} ${s.triar}`} chave={texto}>
      <Titulo sai={t.triar.sai}>{t.triar.titulo}</Titulo>
      <p className={s.apoio}>{t.triar.texto}</p>
      <div className={s.triagem}>
        <p className={s.frase}>
          <span className="so-leitor">{t.triar.pedido}: </span>
          {partes.map((p, i) => (p.campo ? <mark key={i} style={varia({ "--i": ORDEM.indexOf(p.campo) })}>{p.texto}</mark> : <span key={i}>{p.texto}</span>))}
        </p>
        <dl>
          <div className={s.numero} style={varia({ "--i": 0 })}>
            <dt>{t.triar.campos.quantidade}</dt>
            <dd>{quantidade.toLocaleString("pt-BR")}</dd>
          </div>
          {campos.map((c) => (
            <div key={c.rotulo} style={varia({ "--i": c.i })} data-vazio={c.valor ? undefined : ""}>
              <dt>{c.rotulo}</dt>
              <dd>{c.valor ?? t.triar.vazio}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Cena>
  );
}

/* ---------- 2. a cotação: cada fornecedor preenche a própria linha ---------- */

function Cotar() {
  const { sim } = useCompra();
  const { colunas, dias, semResposta } = t.cotar;
  /* Responde primeiro quem entrega antes; quem não respondeu fica por último. */
  const linhas = [...sim.convidados]
    .map((c) => ({ ...c, proposta: sim.propostas.find((p) => p.id === c.id) }))
    .sort((a, b) => (a.proposta?.prazoDias ?? 999) - (b.proposta?.prazoDias ?? 999));

  return (
    <Cena id="cotar" className={`${s.etapa} ${s.cotar}`} chave={sim.texto}>
      <Titulo sai={t.cotar.sai}>{t.cotar.titulo}</Titulo>
      <p className={s.apoio}>{t.cotar.texto}</p>
      <table className={s.cotacao}>
        <thead>
          <tr><th scope="col">{colunas.fornecedor}</th><th scope="col">{colunas.unitario}</th><th scope="col">{colunas.entrega}</th><th scope="col">{colunas.pagamento}</th></tr>
        </thead>
        <tbody>
          {linhas.map(({ id, curto, proposta: p }, i) => (
            <tr key={id} style={varia({ "--i": i })} data-mudo={p ? undefined : ""}>
              <th scope="row">{curto}</th>
              {p ? (
                <>
                  <td data-rotulo={colunas.unitario}><span>{reais(p.unitario)}</span></td>
                  <td data-rotulo={colunas.entrega}><span>{dias(p.prazoDias)}</span></td>
                  <td data-rotulo={colunas.pagamento}><span>{dias(p.pagamentoDias)}</span></td>
                </>
              ) : (
                <td colSpan={3}><span>{semResposta}</span></td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Cena>
  );
}

/* ---------- 3. a comparação: quanto melhor a proposta, maior o nome ---------- */

function Comparar() {
  const compra = useCompra();
  const { sim } = compra;
  const [criterio, setCriterio] = useState<Criterio>("preco");
  const lugar = posicoes(sim.propostas, criterio);
  const atual = vencedora(compra);
  const frente = sim.propostas.find((p) => lugar[p.id].lugar === 0)!;
  const criterios = useDesliza<HTMLDivElement>(criterio);

  return (
    <Cena id="comparar" className={`${s.etapa} ${s.comparar}`} chave={sim.texto}>
      <Titulo sai={t.comparar.sai}>{t.comparar.titulo}</Titulo>
      <p className={s.apoio}>{t.comparar.texto}</p>
      <div className={`${s.criterios} desliza`} role="group" aria-label={t.comparar.pergunta} ref={criterios}>
        <span aria-hidden>{t.comparar.pergunta}</span>
        {CRITERIOS.map((c) => <button key={c} type="button" aria-pressed={c === criterio} data-aba="" data-ativa={c === criterio ? "" : undefined} onClick={() => setCriterio(c)}><span>{t.comparar.criterios[c]}</span></button>)}
      </div>
      <p className="so-leitor" role="status">{t.comparar.frente(frente.nome, t.comparar.criterios[criterio])}</p>
      <ul className={s.disputa} style={varia({ "--n": sim.propostas.length })}>
        {sim.propostas.map((p) => (
          <li key={p.id} style={varia({ "--lugar": lugar[p.id].lugar, "--forca": lugar[p.id].forca })}>
            <span className={s.nome}><span>{p.curto}{p.id === compra.escolhida && <Caneta traco="volta" className={s.volta} />}</span></span>
            <span className={s.valores}>
              <span data-ativo={criterio === "preco" ? "" : undefined}>{reais(p.total)}</span>
              <span data-ativo={criterio === "prazo" ? "" : undefined}>{t.comparar.criterios.prazo} {t.cotar.dias(p.prazoDias)}</span>
              <span data-ativo={criterio === "pagamento" ? "" : undefined}>{t.comparar.criterios.pagamento} {t.cotar.dias(p.pagamentoDias)}</span>
            </span>
            <button type="button" aria-pressed={p.id === atual.id} data-sua={p.id === compra.escolhida ? "" : undefined} aria-label={t.comparar.escolher(p.nome)} onClick={() => escolher(p.id)}>
              {p.id !== atual.id ? t.comparar.acao : compra.escolhida ? t.comparar.escolhida : t.comparar.sugerida}
            </button>
          </li>
        ))}
      </ul>
    </Cena>
  );
}

/* ---------- 4. a aprovação: só uma pessoa assina ---------- */

function Aprovar() {
  const compra = useCompra();
  const { sim, assinatura } = compra;
  const proposta = vencedora(compra);
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const escrito = assinatura?.nome ?? nome;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const limpo = nome.trim().replace(/\s+/g, " ");
    setErro(!limpo);
    if (!limpo) {
      if (erro) tremer(campo.current);
      return campo.current?.focus();
    }
    assinar(limpo);
    campo.current?.blur();
  };

  return (
    <Cena id="aprovar" className={s.etapa} chave={sim.texto}>
      <Titulo sai={t.aprovar.sai}>{t.aprovar.titulo}</Titulo>
      <p className={s.apoio}>{t.aprovar.texto}</p>
      <form className={s.assinatura} onSubmit={enviar} noValidate data-assinado={assinatura ? "" : undefined}>
        <p className={s.decisao}><b>{t.aprovar.resumo(reais(proposta.total), proposta.nome)}</b> {t.aprovar.alcada[alcadaDe(proposta.total)]}</p>
        <label htmlFor="assinatura">{t.aprovar.rotulo}</label>
        <div className={s.pauta}>
          <Caneta traco="xis" className={s.aqui} />
          <div className={s.firma} style={varia({ "--letras": escrito.length || 1 })}>
            <input
              id="assinatura" ref={campo} value={escrito} readOnly={assinatura !== null} maxLength={40}
              autoComplete="name" enterKeyHint="done" placeholder={t.aprovar.exemplo} aria-invalid={erro} aria-describedby="assinatura-aviso"
              onChange={(e) => { setNome(e.target.value); setErro(false); }}
            />
            {/* O nome de novo, invisível, só para a rubrica ter a largura dele. */}
            {assinatura && <span aria-hidden>{assinatura.nome}<Caneta traco="rubrica" className={s.rubrica} /></span>}
          </div>
          {!assinatura && <button type="submit">{t.aprovar.botao}</button>}
        </div>
        <p id="assinatura-aviso" role="status" className={s.recibo}>
          {erro && <span className="erro-chega">{t.aprovar.erro}</span>}
          {assinatura && t.aprovar.aprovado(assinatura.hora)}
          {assinatura && <button type="button" onClick={() => { assinar(null); campo.current?.focus(); }}>{t.aprovar.desfazer}</button>}
        </p>
      </form>
    </Cena>
  );
}

/* ---------- 5. a ordem de compra ---------- */

function Comprar({ erps }: { erps: readonly LogoErp[] }) {
  const compra = useCompra();
  const { sim, assinatura } = compra;
  const p = vencedora(compra);
  const { campos } = t.comprar;

  const irAssinar = (e: MouseEvent) => {
    e.preventDefault();
    document.getElementById("aprovar")?.scrollIntoView({ behavior: menosMovimento() ? "auto" : "smooth" });
    document.getElementById("assinatura")?.focus({ preventScroll: true });
  };

  return (
    <Cena id="comprar" className={s.etapa} chave={sim.texto}>
      <Titulo sai={t.comprar.sai}>{t.comprar.titulo}</Titulo>
      <p className={s.apoio}>{t.comprar.texto}</p>
      <div className={s.ordem}>
        {assinatura
          ? <p className={s.codigo}>{t.comprar.numero}</p>
          : <p className={s.falta}>{t.comprar.espera} <a href="#aprovar" className="aperta" onClick={irAssinar}>{t.comprar.assinar}</a></p>}
      </div>
      <dl className={s.detalhes}>
        {[
          [campos.fornecedor, p.nome],
          [campos.item, `${sim.quantidade.toLocaleString("pt-BR")} × ${sim.item.nome}`],
          [campos.total, reais(p.total)],
          [campos.entrega, t.cotar.dias(p.prazoDias)],
          [campos.pagamento, t.cotar.dias(p.pagamentoDias)],
          [campos.aprovacao, assinatura?.nome ?? t.linha.esperando],
        ].map(([rotulo, valor]) => <div key={rotulo}><dt>{rotulo}</dt><dd data-mao={assinatura && rotulo === campos.aprovacao ? "" : undefined}>{valor}</dd></div>)}
      </dl>
      <div className={s.erps}>
        <p>{t.comprar.erps}</p>
        <ul>{erps.map((l) => <li key={l.nome}><Image src={l.src} alt={l.nome} width={l.w} height={l.h} sizes="160px" /></li>)}</ul>
      </div>
    </Cena>
  );
}

/* ---------- a compra em uma linha, no pé da tela ---------- */

/** As seções que contam como etapa; antes da primeira, a pessoa está no pedido. */
const ETAPAS = ["triar", "cotar", "comparar", "aprovar", "comprar"] as const;
/** Lugar da aprovação na linha, onde o nome aparece com a letra de quem assinou. */
const APROVACAO = ETAPAS.indexOf("aprovar") + 1;

function Linha() {
  const compra = useCompra();
  const { sim, assinatura } = compra;
  const [atual, setAtual] = useState(0);
  const trilho = useDesliza<HTMLOListElement>(atual);

  useEffect(() => {
    let quadro = 0;
    const ver = () => {
      quadro = 0;
      const meio = window.innerHeight * 0.6;
      setAtual(ETAPAS.filter((id) => document.getElementById(id)!.getBoundingClientRect().top < meio).length);
    };
    const rolou = () => { quadro ||= requestAnimationFrame(ver); };
    ver();
    window.addEventListener("scroll", rolou, { passive: true });
    return () => { window.removeEventListener("scroll", rolou); cancelAnimationFrame(quadro); };
  }, []);

  const p = vencedora(compra);
  const valores = [
    resumir(sim),
    sim.item.categoria,
    t.linha.cotacao(sim.propostas.length, sim.convidados.length),
    `${p.curto}, ${reais(p.total)}`,
    assinatura?.nome ?? t.linha.esperando,
    assinatura ? t.comprar.numero : t.linha.esperando,
  ];

  return (
    <ol className={s.linha} aria-label={t.linha.rotulo} ref={trilho}>
      {t.linha.etapas.map((nome, i) => (
        <li key={nome} data-feita={i <= atual ? "" : undefined} aria-current={i === atual ? "step" : undefined} data-aba="" data-ativa={i === atual ? "" : undefined}>
          <span>{nome}</span>
          <b data-mao={i === APROVACAO && assinatura ? "" : undefined}>{i <= atual ? valores[i] : ""}</b>
        </li>
      ))}
    </ol>
  );
}
