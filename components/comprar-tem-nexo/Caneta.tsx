/**
 * Os traços de caneta. Só marcam o que uma PESSOA decide: riscar o "não" da
 * manchete, circular a proposta escolhida, assinar. `pathLength` 1 deixa o CSS
 * desenhar o traço do começo ao fim com `stroke-dashoffset`.
 */
const TRACOS = {
  risco: { caixa: "0 0 200 40", d: ["M3 25C34 14 58 31 96 20S158 9 197 18"], peso: 7 },
  volta: { caixa: "0 0 200 80", d: ["M39 13C82 1 160 3 185 25 206 47 158 74 95 76 40 77 4 62 7 38 10 15 66 5 128 9"], peso: 1.9 },
  xis: { caixa: "0 0 20 22", d: ["M3 4C7 8 12 13 17 19", "M17 3C12 8 8 13 3 19"], peso: 1.7 },
  rubrica: { caixa: "0 0 200 26", d: ["M3 15C52 5 121 3 197 6 150 8 98 13 64 22"], peso: 1.7 },
} as const;

export function Caneta({ traco, className }: { traco: keyof typeof TRACOS; className?: string }) {
  const { caixa, d, peso } = TRACOS[traco];
  return (
    <svg className={className} viewBox={caixa} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {d.map((p) => <path key={p} d={p} pathLength={1} fill="none" stroke="currentColor" strokeWidth={peso} strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}
