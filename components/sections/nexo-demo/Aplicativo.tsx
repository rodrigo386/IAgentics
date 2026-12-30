"use client";

import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ChartBar, ChatCircleDots, CheckCircle, ClipboardText, Gauge, PaperPlaneTilt, Plus, Presentation, Robot, ShieldCheck, SignOut, Sparkle, Stack, Truck, type Icon } from "@phosphor-icons/react";
import { turno, type Conversa } from "@/lib/nexo-demo/conversa";
import { pendentesDoAgente } from "@/lib/nexo-demo/agentes";
import { FASES, FILME_PROPOSTA_MS, NUMERO, duracaoReal, cotacoes, faseDe, reduzir, type Acao, type Estado, type Tela } from "@/lib/nexo-demo/regras";
import { MiaFlutuante, TelaMia, type Mensagem } from "./Mia";
import { TelaAbrirRc, TelaAprovacoes, TelaMinhas, TelaRequisicoes, type Prefill } from "./TelasRequisicao";
import { TelaCotacoes } from "./TelaCotacoes";
import { InicioMia } from "./InicioMia";
import { TelaAgente } from "./TelaAgente";
import { TelaRelatorios } from "./TelaRelatorios";
import { TelaSpend } from "./TelaSpend";
import { TelaAlcada, TelaFornecedores, TelaSala } from "./TelasPaineis";
import { TelaFecho } from "./TelaFecho";
import { Guia } from "./Guia";
import { botao, botaoLinha } from "./pecas";
import { registrarEvento } from "@/lib/eventos-cliente";
import { useDesliza } from "@/lib/movimento";
import { useDesfazer } from "@/components/ui/desfazer";
import { useDemo } from "./useDemo";

/**
 * A moldura do Nexo Demo (2026-11-27): topo, menu, guia, a MIA flutuante e a
 * tela da vez. Guarda o estado da demonstração (redutor de
 * lib/nexo-demo/regras.ts), grava o avanço no navegador e avisa o servidor
 * do passo mais distante (só o índice) de quem tem cadastro.
 */
/** `token` nulo: entrou sem cadastro (o padrão desde 2026-12-22). O cadastro, no fecho, troca o acesso sem remontar a tela. */
export type Acesso = { token: string | null; nome: string; empresa: string };

export function Aplicativo({ acesso, inicial, sair, guardar, cadastrou }: { acesso: Acesso; cadastrou: (a: Acesso) => void; inicial: Estado; sair: () => void; guardar: (e: Estado) => void }) {
  const { t, l } = useDemo();
  const [e, despacharBase] = useReducer(reduzir, inicial);
  const fase = faseDe(e);
  const [tela, setTela] = useState<Tela>(fase === "fim" ? "fecho" : fase === "inicio" ? "mia" : (t.guia.fases[fase].tela as Tela));
  const telas = t.app.menu.flatMap((m) => m.itens.map((i) => i.id as Tela)).concat("fecho");
  /** A cotação aberta em janela (o número), ou nenhuma. */
  const [rfqAberta, setRfqAberta] = useState<string | null>(null);
  /** O que a MIA mandou preencher no formulário; a chave remonta o formulário a cada pedido. */
  const [prefill, setPrefill] = useState<{ chave: number; valor: Prefill }>({ chave: 0, valor: null });
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  /** A requisição que a MIA está montando pelo chat, ou nenhuma. */
  const [conversa, setConversa] = useState<Conversa | null>(null);
  /** O relatório que a pessoa pediu à MIA; a chave remonta a tela a cada pedido. */
  const [relatorio, setRelatorio] = useState<{ chave: number; pedido: string | null }>({ chave: 0, pedido: null });
  /** Cotações abre na aba do agente quando a pessoa vem de um alerta dele. */
  const [abaAgente, setAbaAgente] = useState(false);
  const [hoje] = useState(() => new Date());
  const conteudo = useRef<HTMLDivElement>(null);
  const enviado = useRef(-1);
  const saudacao = acesso.nome.trim().split(/\s+/)[0] || acesso.empresa;
  const primeiroNome = saudacao || t.app.visitante;
  /* Conta quem CHEGA ao fim, com ou sem cadastro; recarregar já no fim não conta de novo. */
  const faseAnterior = useRef(fase);
  useEffect(() => {
    if (fase === "fim" && faseAnterior.current !== "fim") registrarEvento("demo_concluiu");
    faseAnterior.current = fase;
  }, [fase]);

  useEffect(() => {
    guardar(e);
    const passo = FASES.indexOf(fase);
    if (!acesso.token || passo <= enviado.current) return;
    enviado.current = passo;
    void fetch("/api/nexo-demo/passo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: acesso.token, passo }), keepalive: true }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `guardar` é recriada a cada render do pai; o que importa é o estado.
  }, [acesso.token, e, fase]);

  /* As propostas "chegam" um instante depois do envio dos convites, com a janela aberta ou não. */
  useEffect(() => {
    if (!e.convitesEnviados || e.propostasChegaram) return;
    /* Com alguém para responder, espera a animação do fornecedor (FilmeFornecedor, que tem "Pular"); sem animação ou sem resposta a caminho, não há o que esperar. */
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vemProposta = cotacoes({ ...e, propostasChegaram: true }).length > 0;
    const id = window.setTimeout(() => despacharBase({ tipo: "chegarPropostas" }), parado ? 0 : vemProposta ? duracaoReal(FILME_PROPOSTA_MS) : 1400);
    return () => window.clearTimeout(id);
  }, [e.convitesEnviados, e.propostasChegaram]);

  /* Cada tela é uma entrada no histórico do navegador (#tela): o botão voltar
     anda DENTRO da demo, e recarregar volta à mesma tela. Achado do teste de
     uso de 2026-11-27: voltar tirava a pessoa da demonstração. */
  useEffect(() => {
    const daUrl = () => {
      const h = window.location.hash.slice(1) as Tela;
      if (telas.includes(h)) {
        setTela(h);
        setRfqAberta(null);
      }
    };
    /* A primeira entrada também ganha o #tela: sem ele, voltar até o começo
       mudava o endereço e deixava a tela anterior na frente. */
    if (telas.includes(window.location.hash.slice(1) as Tela)) daUrl();
    else window.history.replaceState(null, "", `#${tela}`);
    window.addEventListener("popstate", daUrl);
    return () => window.removeEventListener("popstate", daUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a lista de telas é fixa.
  }, []);

  const ir = (destino: Tela) => {
    if (destino !== tela) window.history.pushState(null, "", `#${destino}`);
    setTela(destino);
    setRfqAberta(null);
    conteudo.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  const abrirRfq = (numero: string) => {
    setAbaAgente(false);
    ir("cotacoes");
    setRfqAberta(numero);
  };
  const abrirMinhaRfq = () => abrirRfq(NUMERO);
  const verAgente = () => {
    setAbaAgente(true);
    ir("cotacoes");
  };
  const novoChat = () => {
    setMensagens([]);
    setConversa(null);
  };
  /** "Recomeçar" acontece na hora e fica desfazível até a pessoa seguir em frente (regra 3). */
  const recomeco = useDesfazer();
  /** A animação do gestor aprovando, tocada sozinha logo depois de abrir a RC (ver `despachar`). */
  const [filmeRc, setFilmeRc] = useState(false);
  const despachar = (a: Acao) => {
    /* RC aberta: a aprovação do gestor acontece sozinha e a tela de aprovações
       já mostra a animação (2026-11-27, pedido do Rodrigo: "após a criação da
       RC, iniciar automaticamente a animação da aprovação, os passos
       anteriores não são relevantes mostrar"). Sem animação (reduced motion),
       vai direto à cotação. */
    if (a.tipo === "abrirRc" && !e.rc && reduzir(e, a).rc) {
      recomeco.retirar();
      despacharBase(a);
      despacharBase({ tipo: "aprovarRc" });
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) abrirMinhaRfq();
      else {
        setFilmeRc(true);
        ir("aprovacoes");
      }
      return;
    }
    despacharBase(a);
    if (a.tipo === "reiniciar") {
      novoChat();
      setAbaAgente(false);
      ir("mia");
      recomeco.oferecer(t.app.recomecou, () => {
        despacharBase({ tipo: "restaurar", estado: e });
        setMensagens(mensagens);
        setConversa(conversa);
        ir(tela);
      }, true);
    } else recomeco.retirar();
    /* Aprovada a seleção, a tela de aprovações mostra a animação da alçada e só então leva ao resumo (TelaAprovacoes). */
  };
  /** Devolve se a resposta levou a pessoa a uma tela: o painel flutuante fecha para não cobrir o que a MIA fez. */
  const perguntar = (texto: string) => {
    recomeco.retirar();
    const { resposta: r, conversa: seguinte, abrir, formulario } = turno(texto, e, conversa, hoje, l);
    setConversa(seguinte);
    setMensagens((ms) => [...ms, { de: "voce", texto }, { de: "mia", texto: r.texto, bloco: r.bloco, opcoes: r.opcoes, requisicao: r.requisicao }]);
    const preencher = formulario ?? r.preencher;
    if (preencher) setPrefill((p) => ({ chave: p.chave + 1, valor: preencher }));
    if (r.relatorio !== undefined) setRelatorio((x) => ({ chave: x.chave + 1, pedido: r.relatorio! }));
    if (r.ir) ir(r.ir);
    if (abrir) despachar({ tipo: "abrirRc", form: abrir, lingua: l });
    return Boolean(r.ir || abrir);
  };
  /* O pedido da MIA vale uma vez: o formulário o consome ao montar, senão voltar à tela preencheria de novo. */
  const consumirPrefill = () => setPrefill((p) => (p.valor === null ? p : { chave: p.chave, valor: null }));

  const g = t.guia.fases[fase];
  const noDestino = tela === g.tela && (g.tela !== "cotacoes" || rfqAberta === NUMERO);
  const props = { e, despachar, ir, nome: primeiroNome, hoje };
  const mia = { e, mensagens, perguntar, novoChat };
  /** Quantas pendências cada item do menu carrega. */
  const selos: Partial<Record<Tela, number>> = { aprovacoes: e.selecaoEnviada && !e.ocGerada ? 1 : 0, agente: pendentesDoAgente(e).length };
  const irMenu = (id: Tela) => {
    setAbaAgente(false);
    ir(id);
  };
  const itens: { id: string; rotulo: string }[] = t.app.menu.flatMap((m) => [...m.itens]);
  const menu = useDesliza<HTMLDivElement>(tela);
  const faixa = useDesliza<HTMLElement>(tela);
  return (
    <div className="nexo-demo flex min-h-dvh flex-col" data-pele>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-surface px-4">
        <Image src="/nexo-app-icon.svg" alt="" width={26} height={26} />
        <span className="text-base font-semibold text-fg">{t.app.marca}</span>
        <span className="rounded-full bg-[#ece5ff] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-accent-text">{t.app.selo}</span>
        <span className="ml-2 hidden text-xs text-fg-muted md:inline">{t.app.faixa}</span>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden text-right leading-tight sm:block">
            <p className="max-w-[22ch] truncate text-sm font-medium text-fg">{acesso.nome || acesso.empresa || t.app.visitante}</p>
            <p className="max-w-[28ch] truncate text-[11px] text-fg-muted">{acesso.nome ? acesso.empresa : t.app.perfil}</p>
          </div>
          <a href={t.fecho.whatsappHref} target="_blank" rel="noopener noreferrer" className={`${botao} !px-3 !py-2`}>
            <ChatCircleDots size={16} aria-hidden="true" />
            <span className="hidden sm:inline">{t.app.falar}</span>
            <span className="sr-only sm:hidden">{t.app.falar}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              window.history.replaceState(null, "", window.location.pathname);
              sair();
            }}
            className={`${botaoLinha} canto relative !px-3 !py-2`} style={{ "--ate-cima": "11px", "--ate-direita": "1rem" } as CSSProperties} aria-label={t.app.sair} title={t.app.sair}>
            <SignOut size={16} aria-hidden="true" />
          </button>
        </div>
      </header>
      <p className="border-b border-line bg-surface px-4 py-1.5 text-center text-xs text-fg-muted md:hidden">{t.app.faixa}</p>

      <div className="flex min-h-0 flex-1">
        {/* Menu: coluna no desktop; no celular, faixa que rola de lado. */}
        <nav aria-label={t.app.marca} className="esmaece-y sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 flex-col gap-3 overflow-y-auto border-r border-line bg-surface p-3 lg:flex">
          <div ref={menu} className="desliza flex flex-col gap-3 [--destaque:#e8ecff]">
            {t.app.menu.map((grupo) => (
              <div key={grupo.grupo} className="flex flex-col gap-0.5">
                <p className="px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-fg-subtle">{grupo.grupo}</p>
                {grupo.itens.map((i) => (
                  <ItemMenu key={i.id} id={i.id as Tela} ativo={tela === i.id} rotulo={i.rotulo} selo={selos[i.id as Tela]} onClick={() => irMenu(i.id as Tela)} />
                ))}
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-0.5 border-t border-line pt-3" aria-hidden="true">
            <p className="px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-fg-subtle">{t.app.completa}</p>
            {t.app.menuCompleto.map((i) => (
              <span key={i} className="px-3 py-1 text-sm text-fg-subtle/70">
                {i}
              </span>
            ))}
          </div>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col">
          <nav ref={faixa} aria-label={t.app.marca} className="desliza esmaece-x flex gap-1 overflow-x-auto border-b border-line bg-surface px-2 py-2 [--destaque:#e8ecff] lg:hidden">
            {itens.map((i) => (
              <ItemMenu key={i.id} id={i.id as Tela} ativo={tela === i.id} rotulo={i.rotulo} selo={selos[i.id as Tela]} onClick={() => irMenu(i.id as Tela)} compacto />
            ))}
          </nav>

          <Guia e={e} naMia={tela === "mia"} noDestino={noDestino} irDestino={() => (g.tela === "cotacoes" ? abrirMinhaRfq() : ir(g.tela as Tela))} reiniciar={() => despachar({ tipo: "reiniciar" })} recomeco={recomeco} />

          <main id="conteudo" ref={conteudo} tabIndex={-1} className="flex-1 px-4 pb-28 pt-6 outline-none sm:px-6 sm:pt-8">
            <div className={`mx-auto flex flex-col gap-5 ${["cotacoes", "requisicoes", "spend", "sala", "fornecedores", "relatorios", "agente"].includes(tela) ? "max-w-[1160px]" : "max-w-[980px]"}`}>
              {tela === "mia" ? <TelaMia nome={saudacao} {...mia} inicio={<InicioMia e={e} hoje={hoje} ir={irMenu} verAgente={verAgente} abrirRfq={abrirRfq} perguntar={perguntar} />} /> : null}
              {tela === "abrir" ? <TelaAbrirRc key={prefill.chave} {...props} prefill={prefill.valor} consumirPrefill={consumirPrefill} /> : null}
              {tela === "minhas" ? <TelaMinhas {...props} /> : null}
              {tela === "aprovacoes" ? <TelaAprovacoes {...props} abrirRfq={abrirMinhaRfq} filmeRc={filmeRc} consumirFilmeRc={() => setFilmeRc(false)} /> : null}
              {tela === "requisicoes" ? <TelaRequisicoes {...props} /> : null}
              {tela === "cotacoes" ? <TelaCotacoes {...props} aberta={rfqAberta} abrir={setRfqAberta} agente={abaAgente} verAgente={setAbaAgente} /> : null}
              {tela === "agente" ? <TelaAgente {...props} verCompras={verAgente} /> : null}
              {tela === "relatorios" ? <TelaRelatorios key={relatorio.chave} pedido={relatorio.pedido} consumirPedido={() => setRelatorio((x) => (x.pedido === null ? x : { ...x, pedido: null }))} /> : null}
              {tela === "spend" ? <TelaSpend /> : null}
              {tela === "sala" ? <TelaSala {...props} /> : null}
              {tela === "fornecedores" ? <TelaFornecedores {...props} /> : null}
              {tela === "alcada" ? <TelaAlcada {...props} /> : null}
              {tela === "fecho" ? <TelaFecho {...props} acesso={acesso} cadastrou={cadastrou} /> : null}
            </div>
          </main>
        </div>
      </div>
      {tela === "mia" || rfqAberta ? null : <MiaFlutuante {...mia} />}
    </div>
  );
}

const ICONES: Record<Tela, Icon> = { mia: Sparkle, abrir: Plus, minhas: ClipboardText, aprovacoes: CheckCircle, requisicoes: Stack, cotacoes: PaperPlaneTilt, fornecedores: Truck, agente: Robot, spend: ChartBar, relatorios: Presentation, sala: Gauge, alcada: ShieldCheck, fecho: CheckCircle };

function ItemMenu({ id, ativo, rotulo, selo = 0, onClick, compacto = false }: { id: Tela; ativo: boolean; rotulo: string; selo?: number; onClick: () => void; compacto?: boolean }) {
  const { t } = useDemo();
  const Icone = ICONES[id];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={ativo ? "page" : undefined}
      data-aba=""
      data-ativa={ativo ? "" : undefined}
      className={`flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-sm ${compacto ? "shrink-0 whitespace-nowrap" : ""} ${ativo ? "font-medium text-accent" : "text-fg hover:bg-bg"}`}
    >
      <Icone size={16} weight={ativo ? "fill" : "regular"} className={ativo ? "" : "text-fg-muted"} aria-hidden="true" />
      <span>{rotulo}</span>
      {selo > 0 ? (
        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c8281f] px-1.5 text-[11px] font-semibold tabular-nums text-white">
          <span aria-hidden="true">{selo}</span>
          <span className="sr-only">{t.app.pendentes(selo)}</span>
        </span>
      ) : null}
    </button>
  );
}
