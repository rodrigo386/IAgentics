import { imagensOg } from "@/lib/content-og";

/**
 * Que imagem de compartilhamento cada página usa (2026-12-30, item 22 da
 * análise do Jesse: as 51 páginas dividiam a mesma).
 *
 * Quatro modelos: `produto` (tela real do Nexo), `academy` (foto ou capas),
 * `ferramenta` (o cartão de resultado) e `artigo` (só o título). A home, a
 * privacidade e os regulamentos seguem com a imagem do site
 * (app/opengraph-image.tsx).
 *
 * Este módulo é leve de propósito: lib/seo.ts o importa em toda página. O que
 * o desenho precisa (números, arquivos) está em lib/og/cartoes.ts.
 */

/** Suba este número quando mudar o desenho, uma foto ou um número de cartão. O
 *  endereço leva `?v=`, porque Cloudflare, WhatsApp e LinkedIn guardam a imagem
 *  pela URL: sem isso, quem já compartilhou continua vendo a antiga. */
export const VERSAO_DESENHO = 1;

export type Modelo = "produto" | "academy" | "ferramenta" | "artigo";
export type ImagemDePagina = { id: string; modelo: Modelo; rotulo: string; titulo: string };

const f = imagensOg.ferramentas;

export const IMAGENS_DE_PAGINA: Record<string, ImagemDePagina> = {
  "/nexo/compras": { id: "nexo-compras", modelo: "produto", ...imagensOg.nexoCompras },
  "/nexo/gestao-de-ativos": { id: "nexo-gestao-de-ativos", modelo: "produto", ...imagensOg.nexoAtivos },
  "/nexo/demo": { id: "nexo-demo", modelo: "produto", ...imagensOg.nexoDemo.pt },
  "/en/nexo/demo": { id: "en-nexo-demo", modelo: "produto", ...imagensOg.nexoDemo.en },
  "/academy": { id: "academy", modelo: "academy", ...imagensOg.academy.pt },
  "/en/academy": { id: "en-academy", modelo: "academy", ...imagensOg.academy.en },
  "/cursos": { id: "cursos", modelo: "academy", ...imagensOg.cursos },
  "/ferramentas": { id: "ferramentas", modelo: "ferramenta", ...f.indice },
  "/reforma-tributaria-compras": { id: "calculadora-reforma", modelo: "ferramenta", rotulo: f.calculadora.rotulo, titulo: f.calculadora.titulo },
  "/consulta-ncm-cclasstrib": { id: "consulta-ncm", modelo: "ferramenta", rotulo: f.consulta.rotulo, titulo: f.consulta.titulo },
  "/ferramentas/icms-ibs-cbs": { id: "icms-ibs-cbs", modelo: "ferramenta", rotulo: f.icms.rotulo, titulo: f.icms.titulo },
  "/ferramentas/raio-x-do-gasto": { id: "raio-x-do-gasto", modelo: "ferramenta", rotulo: f.raioX.rotulo, titulo: f.raioX.titulo },
  "/ferramentas/pedido-de-cotacao": { id: "pedido-de-cotacao", modelo: "ferramenta", rotulo: f.pedido.rotulo, titulo: f.pedido.titulo },
  "/diagnose-compras": { id: "diagnose-compras", modelo: "ferramenta", rotulo: f.diagnose.rotulo, titulo: f.diagnose.titulo },
  "/artigos": { id: "artigos", modelo: "artigo", ...imagensOg.artigos },
};

export function imagemDoArtigo(a: { slug: string; titulo: string; categoria: string }): ImagemDePagina {
  return { id: `artigo-${a.slug}`, modelo: "artigo", rotulo: a.categoria, titulo: a.titulo };
}

/** djb2: curto, estável e sem `node:crypto`, para o endereço mudar com o texto. */
function resumo(texto: string): string {
  let h = 5381;
  for (let i = 0; i < texto.length; i++) h = ((h * 33) ^ texto.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function caminhoDaImagem(i: ImagemDePagina): string {
  return `/og/${i.id}.jpg?v=${VERSAO_DESENHO}-${resumo(`${i.rotulo}|${i.titulo}`)}`;
}
