/**
 * Gera lib/borroes.ts: a versão minúscula de cada foto, capa e tela do site,
 * que aparece borrada até a imagem de verdade carregar (regra de interface 11).
 * Rode depois de trocar ou acrescentar uma imagem das pastas abaixo:
 *
 *   node scripts/borroes.mjs
 *
 * Logo, selo e imagem com fundo transparente ficam de fora: o borrado apareceria
 * por trás deles.
 */
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const PASTAS = ["vitrine", "academy", "nexo/telas", "depoimentos"];
const SOLTAS = ["comprar-tem-nexo-socios-v1.jpg"];
const RAIZ = new URL("../public", import.meta.url).pathname;

const arquivos = [...PASTAS.flatMap((p) => readdirSync(join(RAIZ, p)).filter((a) => a.endsWith(".jpg")).map((a) => `${p}/${a}`)), ...SOLTAS].sort();
const linhas = [];
for (const a of arquivos) {
  const dados = await sharp(join(RAIZ, a)).resize({ width: 10 }).webp({ quality: 35, effort: 6 }).toBuffer();
  linhas.push(`  "/${a}": "${dados.toString("base64")}",`);
}

writeFileSync(
  new URL("../lib/borroes.ts", import.meta.url),
  `/** Gerado por scripts/borroes.mjs. Não edite à mão. */
const BORROES: Record<string, string> = {
${linhas.join("\n")}
};

/**
 * Do borrado ao nítido (regra 11): espalhe no <Image> de foto, capa ou tela.
 * Só em componente de servidor, para o mapa não ir para o navegador. Imagem que
 * ainda não está no mapa carrega como sempre.
 */
export const borrao = (src: string) => (BORROES[src] ? { placeholder: "blur" as const, blurDataURL: \`data:image/webp;base64,\${BORROES[src]}\` } : {});
`,
);
console.log(`${arquivos.length} imagens em lib/borroes.ts`);
