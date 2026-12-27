import type { ReactNode } from "react";

/**
 * Um ícone vira o outro com um leve desfoque (regra 27): copiar vira visto,
 * tocar vira pausar. Os dois ficam no mesmo lugar e só um aparece. São
 * decoração: o nome do botão diz o estado.
 */
export function TrocaIcone({ trocado, de, para, className = "" }: { trocado: boolean; de: ReactNode; para: ReactNode; className?: string }) {
  return (
    <span className={`troca-icone ${className}`} aria-hidden="true">
      <span className="grid place-items-center" data-fora={trocado ? "" : undefined}>
        {de}
      </span>
      <span className="grid place-items-center" data-fora={trocado ? undefined : ""}>
        {para}
      </span>
    </span>
  );
}
