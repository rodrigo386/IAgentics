import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { site } from "@/lib/content";
import { CAPAS, cartaoDa, FOTOS, type Cartao } from "./cartoes";
import type { ImagemDePagina } from "./imagens";

/**
 * O desenho das imagens de compartilhamento: 1200×630, fundo claro, o logo em
 * cima, o título grande à esquerda e, à direita, o que a página tem para
 * mostrar. Segue docs/DESIGN.md: tinta sobre papel, violeta só como
 * preenchimento, Manrope.
 *
 * Sai em JPEG: em PNG, as que levam foto passavam de 600 KB, e o WhatsApp
 * deixa de mostrar imagem pesada.
 */
const INK = "#131723";
const PAPER = "#F8F8F8";
const VIOLETA = "#7607E8";
const SUAVE = "#5b6070";
const LINHA = "rgba(19,23,35,0.12)";
const SOMBRA = "0 24px 60px rgba(19,23,35,0.16)";
export const TAMANHO = { width: 1200, height: 630 };

const doProjeto = (arquivo: string) => join(process.cwd(), arquivo);
const dataUri = (b: Buffer, tipo: string) => `data:${tipo};base64,${b.toString("base64")}`;

/** O lockup é branco sobre transparência; aqui ele é pintado de tinta pelo próprio recorte. */
async function logo(): Promise<string> {
  const { data: alfa, info } = await sharp(doProjeto("public/iagentics-lockup.png")).ensureAlpha().extractChannel(3).resize({ height: 104 }).raw().toBuffer({ resolveWithObject: true });
  const png = await sharp({ create: { width: info.width, height: info.height, channels: 3, background: INK } })
    .joinChannel(alfa, { raw: { width: info.width, height: info.height, channels: 1 } })
    .png()
    .toBuffer();
  return dataUri(png, "image/png");
}

type Recorte = { left: number; top: number; width: number; height: number };
const foto = async (arquivo: string, largura: number, altura: number, recorte?: Recorte) =>
  dataUri(await (recorte ? sharp(doProjeto(arquivo)).extract(recorte) : sharp(doProjeto(arquivo))).resize(largura * 2, altura * 2, { fit: "cover", position: "top" }).jpeg({ quality: 88 }).toBuffer(), "image/jpeg");

/** O corpo da letra cai conforme o título cresce, para nunca passar de quatro linhas. */
function corpo(titulo: string, larga: boolean): number {
  const n = titulo.length;
  if (larga) return n <= 52 ? 76 : n <= 78 ? 66 : 58;
  return n <= 34 ? 62 : n <= 46 ? 56 : 50;
}

function Resultado({ cartao }: { cartao: Cartao }) {
  const lista = cartao.linhas.every((l) => !l.valor);
  return (
    <div style={{ position: "absolute", left: 690, top: 0, width: 440, height: 630, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", background: "#fff", boxShadow: SOMBRA, padding: lista ? "22px 36px" : "32px 36px 0" }}>
        {cartao.exemplo ? <div style={{ display: "flex", fontSize: 21, lineHeight: 1.35, color: SUAVE, margin: lista ? "8px 0 6px" : "0 0 10px" }}>{cartao.exemplo}</div> : null}
        {cartao.linhas.map((l, i) => {
          const fim = !lista && i === cartao.linhas.length - 1;
          return (
            <div key={l.nome} style={{ display: "flex", flexDirection: "column", padding: fim ? "20px 36px 26px" : "17px 0", margin: fim ? "6px -36px 0" : 0, borderTop: i > 0 && !fim ? `1px solid ${LINHA}` : "none", background: fim ? VIOLETA : "transparent", color: fim ? PAPER : INK }}>
              <div style={{ display: "flex", fontSize: lista ? 26 : 21, color: lista ? INK : fim ? PAPER : SUAVE }}>{l.nome}</div>
              {l.valor ? <div style={{ display: "flex", marginTop: 4, fontSize: 36, fontWeight: 700, letterSpacing: "-0.02em" }}>{l.valor}</div> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

async function direita(i: ImagemDePagina) {
  const f = FOTOS[i.id];
  if (i.modelo === "produto" && f) {
    const src = await foto(f.arquivo, f.largura, f.altura, f.recorte);
    /* A tela entra pela direita e sai da imagem: dá para ler o começo dela, em tamanho que o celular mostra. */
    return (
      <div style={{ position: "absolute", left: 660, top: 90, display: "flex", borderRadius: 18, overflow: "hidden", boxShadow: SOMBRA, background: "#fff" }}>
        <img src={src} width={f.largura} height={f.altura} alt="" />
      </div>
    );
  }
  if (i.modelo === "academy" && f) {
    const src = await foto(f.arquivo, 500, 630);
    return <img src={src} width={500} height={630} alt="" style={{ position: "absolute", left: 700, top: 0 }} />;
  }
  if (i.modelo === "academy") {
    const capas = await Promise.all(CAPAS.map((c) => foto(c, 220, 335)));
    return (
      <div style={{ position: "absolute", left: 650, top: 0, display: "flex" }}>
        {capas.map((src, n) => (
          <img key={n} src={src} width={220} height={335} alt="" style={{ position: "absolute", left: n * 145, top: 82 + n * 65, borderRadius: 14, boxShadow: SOMBRA }} />
        ))}
      </div>
    );
  }
  const cartao = cartaoDa(i.id);
  if (i.modelo === "ferramenta" && cartao) return <Resultado cartao={cartao} />;
  /* Artigo: sem imagem ao lado. Uma faixa violeta na borda amarra a série. */
  return <div style={{ position: "absolute", right: 0, top: 0, width: 28, height: 630, background: VIOLETA }} />;
}

export async function desenharImagem(i: ImagemDePagina): Promise<Buffer> {
  const [media, forte, marca, lado] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/Manrope-Medium.ttf")),
    readFile(join(process.cwd(), "app/fonts/Manrope-Bold.ttf")),
    logo(),
    direita(i),
  ]);
  const larga = i.modelo === "artigo";
  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: PAPER, color: INK, fontFamily: "Manrope", overflow: "hidden" }}>
        {lado}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: larga ? 1070 : 610, height: 630, padding: "60px 0 56px 70px" }}>
          <img src={marca} width={221} height={52} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 27, fontWeight: 700, color: VIOLETA, marginBottom: 18 }}>{i.rotulo}</div>
            <div style={{ display: "flex", fontSize: corpo(i.titulo, larga), fontWeight: 500, lineHeight: 1.14, letterSpacing: "-0.02em" }}>{i.titulo}</div>
          </div>
          <div style={{ display: "flex", fontSize: 25, color: SUAVE }}>{site.domain}</div>
        </div>
      </div>
    ),
    {
      ...TAMANHO,
      fonts: [
        { name: "Manrope", data: media, weight: 500, style: "normal" },
        { name: "Manrope", data: forte, weight: 700, style: "normal" },
      ],
    },
  );
  return sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
}
