"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { registrarEvento } from "@/lib/eventos-cliente";
import type { Evento } from "@/lib/eventos";

/** Link interno que soma um evento ao ser clicado (só o nome do evento sai). */
export function LinkMedido({ href, evento, className, children, prefetch }: { href: string; evento: Evento; className?: string; children: ReactNode; prefetch?: boolean }) {
  return (
    <Link href={href} prefetch={prefetch} className={className} onClick={() => registrarEvento(evento)}>
      {children}
    </Link>
  );
}
