"use client";

import { useMemo, useState, type ReactNode } from "react";
import { RCS_NA_FILA, SEMENTES, CATALOGO, SALA } from "@/lib/nexo-demo/dados";
import type { nexoDemo } from "@/lib/nexo-demo/textos";
import { pendentesDoAgente } from "@/lib/nexo-demo/agentes";
import { alcadaDe, codigoRfq, cotacoes, estadoDaSemente, estimadoCentavos, faseDe, itemDoCatalogo, totalSelecionado, type Estado, type Requisicao, type Tela } from "@/lib/nexo-demo/regras";
import { useDesliza } from "@/lib/movimento";
import { Selo, TOM_URGENCIA, cartao, linque } from "./pecas";
import { useDemo } from "./useDemo";

/**
 * O início do Nexo Demo (2026-12-22, como no Nexo 1.8): os números da
 * operação, o que pede atenção e o quadro de cada papel, acima da conversa
 * com a MIA. Tudo sai da operação fictícia e do estado da pessoa; cada
 * alerta e cada linha leva à tela onde se resolve.
 */
type Papel = keyof typeof nexoDemo.inicio.papeis;
type Props = { e: Estado; hoje: Date; ir: (tela: Tela) => void; verAgente: () => void; abrirRfq: (numero: string) => void; perguntar: (texto: string) => void };

function Quadro({ titulo, vazio, children }: { titulo: string; vazio?: string; children?: ReactNode[] }) {
  return (
    <section className={`${cartao} flex flex-col gap-2 !p-4`}>
      <h2 className="text-sm font-semibold text-fg">{titulo}</h2>
      {children && children.length > 0 ? <ul className="flex flex-col divide-y divide-line">{children}</ul> : <p className="py-2 text-sm text-fg-muted">{vazio}</p>}
    </section>
  );
}

function Linha({ titulo, sub, lado, acao }: { titulo: string; sub?: string; lado?: ReactNode; acao?: () => void }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5 text-sm">
      <span className="min-w-0">
        {acao ? (
          <button type="button" onClick={acao} className={`${linque} text-left`}>
            {titulo}
          </button>
        ) : (
          <span className="font-medium text-fg">{titulo}</span>
        )}
        {sub ? <span className="block text-xs tabular-nums text-fg-muted">{sub}</span> : null}
      </span>
      {lado ? <span className="shrink-0 text-xs text-fg-muted">{lado}</span> : null}
    </li>
  );
}

export function InicioMia({ e, hoje, ir, verAgente, abrirRfq, perguntar }: Props) {
  const { t, codigoRc, reais, milhoes, nomeItem, dado } = useDemo();
  const i = t.inicio;
  const [papel, setPapel] = useState<Papel>("comprador");
  const papeis = useDesliza<HTMLDivElement>(papel);
  const abertas = useMemo(() => SEMENTES.filter((s) => s.ate !== "oc").sort((a, b) => b.diasAberto - a.diasAberto).map((s) => ({ ...s, estado: estadoDaSemente(s, hoje) })), [hoje]);
  const itemDe = (s: { itens: readonly { item: string }[] }) => nomeItem(s.itens[0].item);
  const fase = faseDe(e);
  const suaAberta = Boolean(e.rc) && !e.ocGerada;
  const suaRfq = suaAberta && e.rcAprovada;
  const semResposta = abertas.filter((s) => s.ate === "convites" && cotacoes(s.estado).length === 0);
  const atrasadas = abertas.filter((s) => s.diasAberto > 10);
  const doAgente = pendentesDoAgente(e);
  const aguardando = RCS_NA_FILA.filter((r) => r.situacao === "aguardando");
  const irSua = () => ir(t.guia.fases[fase].tela as Tela);

  const numeros: [string, number][] = [
    [i.numeros.requisicoes, RCS_NA_FILA.length + (e.rc ? 1 : 0)],
    [i.numeros.aprovacao, aguardando.length + (e.rc && !e.rcAprovada ? 1 : 0)],
    [i.numeros.cotacoes, abertas.length + (suaRfq ? 1 : 0)],
    [i.numeros.agente, doAgente.length],
  ];
  const alertas: { titulo: string; texto: string; cor: string; acao: () => void }[] = [
    ...(suaAberta ? [{ titulo: i.alertas.sua(e.rcAprovada ? codigoRfq() : codigoRc()), texto: t.guia.fases[fase].texto, cor: "!border-l-accent-text", acao: irSua }] : []),
    ...(doAgente.length > 0 ? [{ titulo: i.alertas.agente(doAgente.length), texto: i.alertas.agenteTexto, cor: "!border-l-[#c77700]", acao: verAgente }] : []),
    ...(semResposta.length > 0 ? [{ titulo: i.alertas.semResposta(semResposta.length), texto: i.alertas.semRespostaTexto(codigoRfq(semResposta[0].numero), semResposta[0].diasAberto), cor: "!border-l-[#c8281f]", acao: () => abrirRfq(semResposta[0].numero) }] : []),
    ...(atrasadas.length > 0 ? [{ titulo: i.alertas.atrasadas(atrasadas.length), texto: i.alertas.atrasadasTexto(codigoRfq(atrasadas[0].numero), atrasadas[0].diasAberto), cor: "!border-l-[#c8281f]", acao: () => abrirRfq(atrasadas[0].numero) }] : []),
  ].slice(0, 3);

  const filaPorCategoria = [...new Set(CATALOGO.map((c) => c.categoria))]
    .map((categoria) => {
      const daqui = abertas.filter((s) => s.itens.some((l) => itemDoCatalogo(l.item)!.categoria === categoria));
      const valor = daqui.flatMap((s) => s.itens).filter((l) => itemDoCatalogo(l.item)!.categoria === categoria).reduce((x, l) => x + itemDoCatalogo(l.item)!.referenciaCentavos * l.qtd, 0);
      return { categoria, n: daqui.length, valor };
    })
    .filter((x) => x.n > 0)
    .sort((a, b) => b.valor - a.valor);

  const quadros: Record<Papel, ReactNode> = {
    solicitante: (
      <>
        <Quadro titulo={i.quadros.minhas} vazio={i.quadros.minhasVazio}>
          {e.rc ? [<Linha key="sua" titulo={`${codigoRc()} · ${itemDe(e.rc)}`} sub={reais(estimadoCentavos(e.rc))} lado={<Selo tom="violeta">{t.guia.fases[fase].nome}</Selo>} acao={() => ir("minhas")} />] : []}
        </Quadro>
        <Quadro titulo={i.quadros.comprarDeNovo}>
          {t.conversa.oQueOpcoes.map((o) => (
            <Linha key={o} titulo={o} acao={() => perguntar(o)} />
          ))}
        </Quadro>
      </>
    ),
    aprovador: (
      <>
        <Quadro titulo={i.quadros.pendencias} vazio={i.quadros.pendenciasVazio}>
          {aguardando.map((r) => (
            <Linha key={r.numero} titulo={`${codigoRc(r.numero)} · ${itemDe(r)}`} sub={`${r.solicitante} · ${reais(estimadoCentavos({ itens: [...r.itens] } as unknown as Requisicao))}`} lado={<Selo tom={TOM_URGENCIA[r.urgencia]}>{dado(r.urgencia)}</Selo>} acao={() => ir("requisicoes")} />
          ))}
        </Quadro>
        <Quadro titulo={i.quadros.selecoes} vazio={i.quadros.selecoesVazio}>
          {[
            ...(e.selecaoEnviada && !e.ocGerada ? [<Linha key="sua" titulo={`${codigoRfq()} · ${itemDe(e.rc!)}`} sub={`${reais(totalSelecionado(e))} · ${dado(alcadaDe(totalSelecionado(e)).aprovador)}`} acao={() => ir("aprovacoes")} />] : []),
            ...abertas.filter((s) => s.ate === "aprovacao").map((s) => <Linha key={s.numero} titulo={`${codigoRfq(s.numero)} · ${itemDe(s)}`} sub={`${reais(totalSelecionado(s.estado))} · ${dado(alcadaDe(totalSelecionado(s.estado)).aprovador)}`} acao={() => abrirRfq(s.numero)} />),
          ]}
        </Quadro>
      </>
    ),
    comprador: (
      <>
        <Quadro titulo={i.quadros.fila}>
          {filaPorCategoria.map((x) => (
            <Linha key={x.categoria} titulo={dado(x.categoria)} sub={reais(x.valor)} lado={i.rcs(x.n)} />
          ))}
        </Quadro>
        <Quadro titulo={i.quadros.semResposta} vazio={i.quadros.semRespostaVazio}>
          {semResposta.map((s) => (
            <Linha key={s.numero} titulo={`${codigoRfq(s.numero)} · ${itemDe(s)}`} sub={i.dias(s.diasAberto)} acao={() => abrirRfq(s.numero)} />
          ))}
        </Quadro>
        <Quadro titulo={i.quadros.analisar}>
          {abertas.filter((s) => s.ate === "propostas").map((s) => (
            <Linha key={s.numero} titulo={`${codigoRfq(s.numero)} · ${itemDe(s)}`} sub={i.dias(s.diasAberto)} acao={() => abrirRfq(s.numero)} />
          ))}
        </Quadro>
      </>
    ),
    gestor: (
      <>
        <Quadro titulo={i.quadros.criticos}>
          {abertas.filter((s) => s.urgencia === "Crítica" || s.diasAberto > 7).map((s) => (
            <Linha key={s.numero} titulo={`${codigoRfq(s.numero)} · ${itemDe(s)}`} sub={s.comprador} lado={<Selo tom={s.diasAberto > 10 || s.urgencia === "Crítica" ? "vermelho" : "ambar"}>{i.dias(s.diasAberto)}</Selo>} acao={() => abrirRfq(s.numero)} />
          ))}
        </Quadro>
        <Quadro titulo={i.quadros.carteiras}>
          {SALA.compradores.map((c) => {
            const dele = abertas.filter((s) => s.comprador === c.nome);
            return <Linha key={c.nome} titulo={c.nome} sub={dado(c.carteira)} lado={`${i.rcs(dele.length)} · ${milhoes(dele.reduce((x, s) => x + estimadoCentavos(s.estado.rc!), 0))}`} />;
          })}
        </Quadro>
      </>
    ),
  };

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {numeros.map(([nome, n]) => (
          <div key={nome} className={`${cartao} flex flex-col-reverse justify-end !px-4 !py-3`}>
            <dt className="text-xs text-fg-muted">{nome}</dt>
            <dd className="text-2xl font-semibold tabular-nums text-fg">{n}</dd>
          </div>
        ))}
      </dl>
      <ul className="grid gap-3 md:grid-cols-3" aria-label={i.alertas.titulo}>
        {alertas.map((a) => (
          <li key={a.titulo}>
            <button type="button" onClick={a.acao} className={`${cartao} h-full w-full !border-l-[3px] !p-4 aperto-leve text-left hover:bg-[#f7f8ff] ${a.cor}`}>
              <span className="block text-sm font-semibold text-fg">{a.titulo}</span>
              <span className="mt-0.5 block text-xs text-fg-muted">{a.texto}</span>
            </button>
          </li>
        ))}
      </ul>
      <div ref={papeis} role="group" aria-label={i.papeisRotulo} className="desliza flex flex-wrap gap-2 [--destaque-recuo:-1px]">
        {(Object.keys(i.papeis) as Papel[]).map((p) => (
          <button key={p} type="button" aria-pressed={papel === p} data-aba="" data-ativa={papel === p ? "" : undefined} onClick={() => setPapel(p)} className={`rounded-full border px-3.5 py-1.5 text-sm ${papel === p ? "border-transparent font-medium text-white" : "border-line bg-surface text-fg hover:border-line-strong"}`}>
            <span>{i.papeis[p]}</span>
          </button>
        ))}
      </div>
      <div key={papel} className={`filhos-em-ordem grid items-start gap-3 ${papel === "comprador" ? "md:grid-cols-3" : "md:grid-cols-2"}`}>{quadros[papel]}</div>
    </div>
  );
}
