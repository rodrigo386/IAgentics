"use client";

import Image from "next/image";
import Link from "next/link";
import { resumir } from "@/lib/comprar-tem-nexo/motor";
import { comprarTemNexo } from "@/lib/comprar-tem-nexo/textos";
import { Cena } from "./Cena";
import { useCompra } from "./estado";
import s from "./secoes.module.css";

const { fecho, cta } = comprarTemNexo;

type Logo = { name: string; src: string; w: number; h: number };

/** O fato, dito de volta para quem acabou de fazer. Quem não assinou não
 *  comprou nada, então lê outra frase. */
export function Fecho({ clientes }: { clientes: { label: string; logos: readonly Logo[] } }) {
  const { sim, assinatura } = useCompra();
  return (
    <Cena className={s.fecho}>
      <h2>{assinatura ? fecho.comprou(resumir(sim)) : fecho.semAssinar}</h2>
      <div className={s.convite}>
        <Link href="/nexo/demo" className={`${s.botao} aperta`}>{cta.demo}</Link>
        <p>{fecho.texto}</p>
      </div>
      <div className={s.clientes}>
        <p>{clientes.label}</p>
        <ul>{clientes.logos.map((l) => <li key={l.name}><Image src={l.src} alt={l.name} width={l.w} height={l.h} sizes="180px" /></li>)}</ul>
      </div>
    </Cena>
  );
}
