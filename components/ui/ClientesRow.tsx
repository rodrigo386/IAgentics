import Image from "next/image";
import { textos } from "@/lib/textos";

/**
 * Fileira de clientes da hero da home, irmã da `PartnersRow` na variante
 * `coluna`: logos oficiais, nas cores deles, sobre a placa clara da marca.
 *
 * Flex com quebra centralizada, e não grade: são cinco placas, e numa grade
 * a que sobra ficaria encostada à esquerda. No celular vão duas por linha
 * (em três, o lockup do QuintoAndar rendia com 11 px de altura), com a quinta
 * no centro; a partir de `sm` as cinco cabem numa linha.
 *
 * A altura do logo depende da proporção: lockup largo (QuintoAndar, 7,6:1)
 * esbarra na largura da placa antes da altura, e marca quase quadrada (CTC,
 * Uchem) precisa de mais altura para pesar o mesmo.
 */
/** Entrada em cascata: a primeira placa parte em `ENTRADA_MS`, as outras a cada
 *  `PASSO_MS`; a cor de cada logo chega `COR_MS` depois da placa dele. */
const ENTRADA_MS = 540;
const PASSO_MS = 110;
const COR_MS = 420;

export function ClientesRow() {
  const { clientes } = textos();

  return (
    <ul aria-label={clientes.label} className="flex w-full flex-wrap justify-center gap-3 sm:flex-nowrap">
      {clientes.logos.map((logo, i) => (
        <li
          key={logo.name}
          className="cliente-placa flex h-16 w-[calc((100%-0.75rem)/2)] items-center justify-center border border-line bg-brand-paper px-3 sm:w-auto sm:flex-1"
          style={{ animationDelay: `${ENTRADA_MS + i * PASSO_MS}ms` }}
        >
          <Image
            src={logo.src}
            alt={logo.name}
            width={logo.w}
            height={logo.h}
            style={{ animationDelay: `${ENTRADA_MS + i * PASSO_MS + COR_MS}ms` }}
            className={`cliente-logo w-auto max-w-full object-contain ${
              logo.w / logo.h > 2.5 ? "max-h-7 sm:max-h-8" : "max-h-10 sm:max-h-11"
            }`}
          />
        </li>
      ))}
    </ul>
  );
}
