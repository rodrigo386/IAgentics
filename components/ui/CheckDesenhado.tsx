import type { CSSProperties } from "react";

/**
 * O visto que se desenha quando a coisa termina (regra 29). Parado, é um visto
 * comum. `circulo` traça o aro antes do risco; sem ele, é o visto dentro de um
 * botão. Decoração: quem anuncia a conclusão é o texto ao lado.
 */
export function CheckDesenhado({ size = 24, circulo = false, traco = circulo ? 1.6 : 2.4, espera, className = "" }: { size?: number; circulo?: boolean; /** Espessura no desenho de 24; peça miúda pede mais. */ traco?: number; /** Segundos até o risco começar, quando o visto entra depois dos vizinhos. */ espera?: number; className?: string }) {
  return (
    <svg className={`check-desenhado ${className}`} style={espera === undefined ? undefined : ({ "--espera-check": `${espera}s` } as CSSProperties)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {circulo ? <circle cx="12" cy="12" r="9.2" pathLength={1} transform="rotate(-90 12 12)" /> : null}
      <path d={circulo ? "M8 12.4l2.7 2.7L16 9.6" : "M5 12.8l4.4 4.4L19 7.4"} pathLength={1} />
    </svg>
  );
}
