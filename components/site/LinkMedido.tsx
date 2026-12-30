"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { registrarEvento } from "@/lib/eventos-cliente";
import type { Evento } from "@/lib/eventos";

/** Link interno que soma um evento ao ser clicado (só o nome do evento sai). */
export function LinkMedido({ href, evento, className, children, prefetch, onClick, "aria-label": nome }: { href: string; evento: Evento; className?: string; children: ReactNode; prefetch?: boolean; onClick?: () => void; "aria-label"?: string }) {
  return (
    <Link href={href} prefetch={prefetch} className={className} aria-label={nome} onClick={() => { registrarEvento(evento); onClick?.(); }}>
      {children}
    </Link>
  );
}
