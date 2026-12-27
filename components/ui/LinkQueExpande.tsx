"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { crescer, menosMovimento } from "@/lib/movimento";

/** Cumpre quando a página nova assume o endereço, que é quando ela já está na tela. */
const trocouDePagina = () =>
  new Promise<void>((ok) => {
    const antes = window.location.href;
    const olhar = () => (window.location.href !== antes ? ok() : void requestAnimationFrame(olhar));
    olhar();
  });

/**
 * O cartão que cresce até virar a página que ele abre (regra 25). É um link
 * comum: sem JavaScript, com menos movimento ou aberto em outra aba, navega como
 * qualquer outro.
 */
export function LinkQueExpande({ href, ...resto }: Omit<ComponentProps<typeof Link>, "href" | "onClick"> & { href: string }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      {...resto}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || menosMovimento()) return;
        e.preventDefault();
        crescer(e.currentTarget, trocouDePagina());
        router.push(href);
      }}
    />
  );
}
