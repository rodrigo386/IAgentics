import { textos } from "@/lib/textos";

/* A sala em perspectiva atrás da hero: chão e duas paredes por onde os
   documentos de Compras deslizam. Decorativa e parada sob reduced motion. */

/* Onde cada documento mora (parede ou chão), a faixa em que corre e o tempo. */
const DOCUMENTOS = [
  { plano: "esq", topo: 18, dur: 26, atraso: -2 },
  { plano: "esq", topo: 46, dur: 31, atraso: -15 },
  { plano: "esq", topo: 64, dur: 23, atraso: -9 },
  { plano: "esq", topo: 30, dur: 35, atraso: -24 },
  { plano: "dir", topo: 22, dur: 29, atraso: -6 },
  { plano: "dir", topo: 52, dur: 24, atraso: -18 },
  { plano: "dir", topo: 70, dur: 33, atraso: -3 },
  { plano: "dir", topo: 38, dur: 27, atraso: -21 },
  { plano: "chao", topo: 30, dur: 30, atraso: -11 },
  { plano: "chao", topo: 55, dur: 25, atraso: -4 },
  { plano: "chao", topo: 72, dur: 34, atraso: -27 },
  { plano: "chao", topo: 42, dur: 28, atraso: -16 },
] as const;

export function Sala() {
  const nomes = textos().heroPalco.documentos;
  return (
    <div aria-hidden className="palco-sala pointer-events-none absolute inset-0 -z-10">
      <div className="palco-caixa">
        {(["esq", "dir", "chao"] as const).map((plano) => (
          <div key={plano} className={`palco-plano palco-${plano}`}>
            {DOCUMENTOS.map((d, i) =>
              d.plano === plano ? (
                <span
                  key={i}
                  className="palco-doc"
                  style={{ [plano === "chao" ? "left" : "top"]: `${d.topo}%`, animationDuration: `${d.dur}s`, animationDelay: `${d.atraso}s` }}
                >
                  <span className="palco-doc-nome">{nomes[i % nomes.length]}</span>
                  <span className="palco-doc-linha" />
                  <span className="palco-doc-linha w-2/3" />
                </span>
              ) : null,
            )}
          </div>
        ))}
      </div>
      <div className="palco-nevoa absolute inset-0" />
    </div>
  );
}
