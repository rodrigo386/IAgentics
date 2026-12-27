import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { borrao } from "@/lib/borroes";
import { comprarTemNexo, contact, credenciais, footer, nexoPage, partners } from "@/lib/content";
import { Arquivo, Cena } from "./Cena";
import { Xis } from "./Xis";
import s from "./secoes.module.css";

const t = comprarTemNexo;
const varia = (v: Record<string, string | number>) => v as CSSProperties;

/** Duas barras que ocupam a tela na proporção do próprio número. */
export function Numeros() {
  return (
    <Cena className={s.numeros}>
      <h2>{t.numeros.titulo}</h2>
      <ul>
        {t.numeros.itens.map((n) => (
          <li key={n.valor} style={varia({ "--valor": n.valor })}>
            <span className={s.barra}><b>{n.valor}%</b></span>
            <p>{n.texto}<small>{t.numeros.rotuloFonte} {n.fonte}</small></p>
          </li>
        ))}
      </ul>
    </Cena>
  );
}

/** O que mais muda de lugar: o arquivo à esquerda se fecha e fica riscado. */
export function Indice() {
  const { titulo, colunas, frentes } = t.indice;
  return (
    <div id="dentro" className={s.indice}>
      <h2>{titulo}</h2>
      {frentes.map((f) => (
        <div key={f.nome} className={s.frente}>
          <h3>{f.nome}</h3>
          <Link href={f.link.href}>{f.link.nome}</Link>
          {f.itens.map((i) => (
            <Cena key={i.entra} className={s.troca}>
              <p className={s.sai}><span className="so-leitor">{colunas.sai}: </span><Arquivo>{i.sai}</Arquivo></p>
              <div className={s.entra}>
                <h4><span className="so-leitor">{colunas.entra}: </span>{i.entra}</h4>
                <p>{i.texto}</p>
              </div>
            </Cena>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Quatro respostas curtas para o que a empresa pergunta primeiro. */
export function Mudanca() {
  return (
    <section className={s.mudanca}>
      <h2>{t.mudanca.titulo}</h2>
      <ul>
        {t.mudanca.itens.map((i) => (
          <li key={i.forte}>
            <b>{i.forte}</b>
            <p>{i.texto}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Uma foto dos três e, embaixo de cada pessoa, o nome dela. No celular a lista
 *  empilha, e quem liga nome e rosto é o primeiro nome logo abaixo da foto. */
export function Socios() {
  const { claudePartner: selo } = credenciais;
  const { foto, pessoas } = t.socios;
  const nomes = new Intl.ListFormat("pt-BR").format(pessoas.map((p) => p.nome));
  return (
    <section className={s.socios}>
      <h2>{t.socios.titulo}</h2>
      <div className={s.retrato}>
        <Image src={foto.src} alt={foto.alt(nomes)} width={foto.w} height={foto.h} sizes="(max-width: 639px) 100vw, (max-width: 1099px) 94vw, 60vw" {...borrao(foto.src)} />
        <p aria-hidden="true">{pessoas.map((p, i) => <span key={p.nome} style={{ left: `${foto.rostos[i]}%` }}>{p.nome.split(" ")[0]}</span>)}</p>
      </div>
      <ul>
        {pessoas.map((p) => (
          <li key={p.nome}><h3>{p.nome}</h3><b>{p.papel}</b><p>{p.texto}</p></li>
        ))}
      </ul>
      <a className={s.selo} href={selo.href} target="_blank" rel="noopener noreferrer">
        <Image src={selo.src} alt={selo.alt} width={selo.w} height={selo.h} sizes="96px" />
        <span>{t.socios.selo}<small>{credenciais.claudePartner.verificar}</small></span>
      </a>
    </section>
  );
}

/** As respostas são as da FAQ do Nexo, já aprovadas. O + é o × girado. */
export function Perguntas() {
  const itens = t.perguntas.escolhidas.map((p) => nexoPage.faq.itens.find((i) => i.pergunta === p)).filter((i) => i !== undefined);
  return (
    <section id="perguntas" className={s.perguntas}>
      <h2>{t.perguntas.titulo}</h2>
      <div>
        {itens.map((i) => (
          <details key={i.pergunta} name="perguntas">
            <summary><h3>{i.pergunta}</h3><i><Xis /></i></summary>
            <p>{i.resposta}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Rodape() {
  const { empresa } = footer;
  return (
    <footer className={s.rodape}>
      <div>
        <Link href="/" className={s.logo} aria-label={t.topo.inicio} />
        <p>{footer.note}</p>
      </div>
      <address>
        <p>{empresa.razao}</p><p>{empresa.cnpj}</p><p>{empresa.endereco}</p>
        <a href={`mailto:${empresa.email}`}>{empresa.email}</a>
      </address>
      <ul>
        {t.rodape.links.map((l) => <li key={l.href}><Link href={l.href}>{l.nome}</Link></li>)}
        {contact.social.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}
      </ul>
      <div className={s.parceiros}>
        <p>{partners.label}</p>
        <ul>{partners.logos.map((l) => <li key={l.name}><Image src={l.src} alt={l.name} width={l.w} height={l.h} sizes="180px" /></li>)}</ul>
      </div>
    </footer>
  );
}
