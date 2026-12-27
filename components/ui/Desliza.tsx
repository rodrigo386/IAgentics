"use client";

import type { HTMLAttributes } from "react";
import { useDesliza } from "@/lib/movimento";

/**
 * A caixa `.desliza` (regra 26) para quem é página de servidor: as abas são
 * links, e o destaque desliza quando a navegação troca `ativa`.
 */
export function Desliza({ ativa, className = "", children, ...resto }: { ativa: unknown } & HTMLAttributes<HTMLElement>) {
  const caixa = useDesliza<HTMLElement>(ativa);
  return (
    <nav ref={caixa} className={`desliza ${className}`} {...resto}>
      {children}
    </nav>
  );
}
