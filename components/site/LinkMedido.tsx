"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { registrarEvento } from "@/lib/eventos-cliente";
import type { Evento } from "@/lib/eventos";

/** Link interno que soma um evento ao ser clicado (só o nome do evento sai). */
export function LinkMedido({ href, evento, className, children }: { href: string; evento: Evento; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={className} onClick={() => registrarEvento(evento)}>
      {children}
    </Link>
  );
}
