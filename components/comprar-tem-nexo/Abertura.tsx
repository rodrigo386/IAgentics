"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type RefObject } from "react";
import { comprarTemNexo } from "@/lib/comprar-tem-nexo/textos";
import { PEDIDO_MAX, type Falta } from "@/lib/comprar-tem-nexo/motor";
import { menosMovimento, tremer } from "@/lib/movimento";
import { Caneta } from "./Caneta";
import { pedir, useCompra } from "./estado";
import { Xis } from "./Xis";
import s from "./abertura.module.css";

const { fora, dentro, topo, cta } = comprarTemNexo;
const { partes } = fora;

/** Onde a rolagem para quando a pessoa fecha só a planilha. */
const SO_PLANILHA = 0.36;
const limitar = (n: number) => Math.min(Math.max(n, 0), 1);
/** Responde ao clique na hora e chega devagar. */
const suave = (t: number) => 1 - (1 - t) ** 3;

/**
 * A abertura: do lado de fora, a planilha e o e-mail; do lado de dentro, o
 * Nexo. O palco fica preso enquanto a página rola, e a rolagem é a ÚNICA
 * linha do tempo (`--p`, de 0 a 1): rolar fecha as janelas, clicar num × rola
 * sozinho até o ponto certo. Voltar abre tudo de novo.
 *
 * Fechadas as janelas, a caneta risca o "não" e "tem Nexo" ocupa o lugar que
 * era da planilha. O "x" é o botão de fechar: dele nasce o círculo claro que
 * abre o lado de dentro.
 *
 * As duas camadas escrevem a frase em lugares e tamanhos diferentes. `medir`
 * calcula quanto cada pedaço de fora anda e cresce para cair em cima do de dentro.
 *
 * Sem JavaScript, com movimento reduzido ou quando o conteúdo não cabe na
 * tela, nada fica preso: as duas camadas aparecem uma embaixo da outra.
 */
export function Abertura() {
  const secao = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const camadaFora = useRef<HTMLDivElement>(null);
  const camadaDentro = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const viagem = useRef(0);

  const preso = () => getComputedStyle(palco.current!).position === "sticky";
  const curso = () => secao.current!.offsetHeight - palco.current!.offsetHeight;

  useEffect(() => {
    const sec = secao.current!;
    const pal = palco.current!;
    let quadro = 0;

    const andar = () => {
      quadro = 0;
      const p = preso() ? limitar((window.scrollY - sec.offsetTop) / curso()) : 0;
      pal.style.setProperty("--p", p.toFixed(4));
    };
    const medir = () => {
      // Texto ampliado ou tela baixa: se não cabe, solta o palco.
      sec.removeAttribute("data-solto");
      const cabe = preso() && [camadaFora.current!, camadaDentro.current!].every((c) => c.firstElementChild!.scrollHeight <= c.firstElementChild!.clientHeight + 1);
      sec.toggleAttribute("data-solto", !cabe);

      // Com --p em 0, cada pedaço está no lugar de onde sai.
      const guardar = (nome: string, valor: number, un = "px") => pal.style.setProperty(nome, `${valor}${un}`);
      guardar("--p", 0, "");
      const peca = (camada: HTMLElement, nome: string) => camada.querySelector<HTMLElement>(`[data-peca="${nome}"]`)!;
      for (const nome of ["comprar", "tem"]) {
        const de = peca(camadaFora.current!, nome).getBoundingClientRect();
        const ate = peca(camadaDentro.current!, nome).getBoundingClientRect();
        guardar(`--${nome}-x`, ate.left - de.left);
        guardar(`--${nome}-y`, ate.top - de.top);
      }
      const letra = (camada: HTMLElement) => parseFloat(getComputedStyle(peca(camada, "comprar")).fontSize);
      guardar("--cresce", letra(camadaDentro.current!) / letra(camadaFora.current!), "");

      // O círculo começa do tamanho do x de dentro e termina no canto mais longe.
      const x = peca(camadaDentro.current!, "x").getBoundingClientRect();
      const base = pal.getBoundingClientRect();
      const cx = x.left + x.width / 2 - base.left;
      const cy = x.top + x.height / 2 - base.top;
      guardar("--porta-x", cx);
      guardar("--porta-y", cy);
      guardar("--porta-de", x.width / 2);
      guardar("--porta-ate", Math.hypot(Math.max(cx, base.width - cx), Math.max(cy, base.height - cy)));
      andar();
    };
    const rolou = () => { quadro ||= requestAnimationFrame(andar); };
    const parar = () => cancelAnimationFrame(viagem.current);

    medir();
    void document.fonts.ready.then(medir);
    const olho = new ResizeObserver(medir);
    olho.observe(pal);
    window.addEventListener("scroll", rolou, { passive: true });
    window.addEventListener("wheel", parar, { passive: true });
    window.addEventListener("touchstart", parar, { passive: true });
    return () => {
      olho.disconnect();
      cancelAnimationFrame(quadro);
      parar();
      window.removeEventListener("scroll", rolou);
      window.removeEventListener("wheel", parar);
      window.removeEventListener("touchstart", parar);
    };
  }, []);

  const irPara = useCallback((p: number, ms: number, depois?: () => void) => {
    cancelAnimationFrame(viagem.current);
    if (!preso()) {
      (p > 0 ? camadaDentro : camadaFora).current!.scrollIntoView();
      depois?.();
      return;
    }
    const de = window.scrollY;
    const ate = secao.current!.offsetTop + p * curso();
    const inicio = performance.now();
    const passo = (agora: number) => {
      const t = ms ? limitar((agora - inicio) / ms) : 1;
      window.scrollTo(0, de + (ate - de) * suave(t));
      if (t < 1) viagem.current = requestAnimationFrame(passo);
      else depois?.();
    };
    viagem.current = requestAnimationFrame(passo);
  }, []);

  /** Entra no Nexo; com mouse, o cursor já cai no campo do pedido. */
  const entrar = useCallback(() => {
    irPara(1, 2200, () => {
      if (window.matchMedia("(hover: hover)").matches) campo.current?.focus({ preventScroll: true });
    });
  }, [irPara]);

  /* Quem navega por teclado chega à camada certa: o foco leva a rolagem junto. */
  const focar = (p: 0 | 1) => () => {
    const atual = Number(palco.current!.style.getPropertyValue("--p"));
    if (preso() && Math.abs(atual - p) > 0.12) irPara(p, 0);
  };

  return (
    <section className={s.secao} ref={secao}>
      <div className={s.palco} ref={palco}>
        <header className={s.topo}>
          <Link href="/" className={`${s.logo} canto`} aria-label={topo.inicio} />
          <nav aria-label={topo.rotulo}>
            {topo.links.map((l) => <a key={l.href} href={l.href} className="canto">{l.nome}</a>)}
          </nav>
        </header>

        <div className={`${s.camada} ${s.fora}`} ref={camadaFora} onFocusCapture={focar(0)}>
          <div className={s.quadro}>
            <h1 className={s.manchete}>
              <span className="so-leitor">{fora.titulo}</span>
              <span className={s.linhas} aria-hidden>
                <span className={s.linha}>
                  <span className={s.comprar} data-peca="comprar">{partes.comprar}</span>
                  <Pilha tipo="planilha" aoFechar={() => irPara(SO_PLANILHA, 1000)} />
                </span>
                <span className={s.linha}>
                  <span className={s.e}>{partes.e}</span>
                  <Pilha tipo="email" aoFechar={entrar} />
                </span>
                <span className={s.linha}>
                  <span className={s.nao}>{partes.nao}<Caneta traco="risco" className={s.risco} /></span>
                  <TemNexo aoFechar={entrar} />
                </span>
              </span>
            </h1>
            <div className={s.pe}>
              <p>{fora.texto}</p>
              <div className={s.acoes}>
                <a href="#pedir" className={`${s.fecharTudo} aperta`} onClick={(e) => { e.preventDefault(); entrar(); }}><i><Xis /></i>{fora.fechar}</a>
                <Link href="/nexo/demo" className={`${s.cheio} aperta`}>{cta.demo}</Link>
              </div>
            </div>
          </div>
        </div>

        <div className={`${s.camada} ${s.dentro}`} id="pedir" ref={camadaDentro} onFocusCapture={focar(1)}>
          <div className={s.quadro}>
            <h2 className={s.frase}>
              <span className="so-leitor">{dentro.lido}</span>
              <span aria-hidden>
                <span className={s.comprar} data-peca="comprar">{partes.comprar}</span> <TemNexo />
              </span>
            </h2>
            <Pedido campo={campo} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** O fim da frase, igual nas duas camadas: do lado de fora o n vira N quando o
 *  "não" sai, e o x é o botão de fechar. */
function TemNexo({ aoFechar }: { aoFechar?: () => void }) {
  return (
    <span className={s.tem} data-peca="tem">
      {partes.tem}{" "}
      <span className={s.n}><b>{partes.ne[0]}</b><b>{dentro.titulo.ne[0]}</b></span>
      {partes.ne[1]}
      <span className={`${s.x} ${aoFechar ? "aperta" : ""}`} data-peca="x" onClick={aoFechar}><Xis /></span>
      {partes.o}
    </span>
  );
}

/** Uma pilha de versões do mesmo pedaço da frase: fechou uma, tem outra atrás. */
function Pilha({ tipo, aoFechar }: { tipo: "planilha" | "email"; aoFechar: () => void }) {
  const nomes = tipo === "planilha" ? fora.planilhas : fora.emails;
  return (
    <span className={`${s.pilha} ${s[tipo]}`}>
      {nomes.map((nome, i) => (
        <span className={s.janela} key={nome} style={{ "--i": i } as CSSProperties}>
          <span className={s.titulo}><span>{nome}</span><i className="aperta" onClick={aoFechar}><Xis /></i></span>
          <span className={s.corpo}>
            {tipo === "planilha"
              ? <span className={s.celulas}>{fora.celulas.flat().map((c, j) => <span key={j}>{c}</span>)}</span>
              : <span className={s.conversa}>{fora.conversa.slice(i).map((l) => <span key={l}>{l}</span>)}</span>}
            <span className={s.pedaco}>{partes[tipo]}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

function Pedido({ campo }: { campo: RefObject<HTMLTextAreaElement | null> }) {
  const { sim } = useCompra();
  const [texto, setTexto] = useState<string>(sim.texto);
  const [falta, setFalta] = useState<Falta | null>(null);
  const caixa = useRef<HTMLDivElement>(null);

  const enviar = (t: string) => {
    setTexto(t);
    const r = pedir(t);
    setFalta(r.ok ? null : r.falta);
    if (!r.ok) {
      // Recusado de novo sem sair do erro: a classe já está lá, então treme por aqui.
      if (falta) tremer(caixa.current);
      return campo.current?.focus();
    }
    campo.current?.blur();
    document.getElementById("triar")?.scrollIntoView({ behavior: menosMovimento() ? "auto" : "smooth" });
  };

  return (
    <form className={s.pedido} onSubmit={(e: FormEvent) => { e.preventDefault(); enviar(texto); }} noValidate>
      <label htmlFor="pedido">{dentro.rotulo}</label>
      <div className={`${s.campo} ${falta ? "treme" : ""}`} ref={caixa}>
        <textarea
          id="pedido" ref={campo} value={texto} rows={1} maxLength={PEDIDO_MAX} autoComplete="off" enterKeyHint="go"
          onChange={(e) => { setTexto(e.target.value.replace(/\n/g, " ")); setFalta(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); enviar(texto); } }}
          aria-invalid={falta !== null} aria-describedby="pedido-aviso"
        />
        <button type="submit">{dentro.botao}</button>
      </div>
      <p id="pedido-aviso" role="status" className={s.aviso}>{falta && <span key={falta} className="erro-chega">{dentro.falta[falta]}</span>}</p>
      <div className={`${s.exemplos} esmaece-x`}>
        <span>{dentro.experimente}</span>
        {dentro.exemplos.map((e) => <button key={e} type="button" onClick={() => enviar(e)}>{e}</button>)}
      </div>
    </form>
  );
}
