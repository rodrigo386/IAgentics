import { existsSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { todosOsArtigos } from "@/lib/artigos";
import { CAPAS, cartaoDa, FOTOS } from "@/lib/og/cartoes";
import { caminhoDaImagem, imagemDoArtigo, IMAGENS_DE_PAGINA } from "@/lib/og/imagens";
import { calcular, CBS_REFERENCIA, IBS_REFERENCIA, reais } from "@/lib/reforma";
import { reforma } from "@/lib/content";
import { ogDaPagina, ogDoArtigo, ROTAS_SITEMAP } from "@/lib/seo";

/** Imagens de compartilhamento por página (2026-12-30, item 22 da análise do Jesse). */
describe("imagem de compartilhamento", () => {
  const paginas = Object.entries(IMAGENS_DE_PAGINA);

  it("toda página do sitemap tem a sua, menos a home e a privacidade", () => {
    const sem = ROTAS_SITEMAP.filter((r) => !IMAGENS_DE_PAGINA[r]);
    expect(sem).toEqual(["/", "/privacidade"]);
  });

  it("nenhum endereço se repete, entre páginas e artigos", () => {
    const ids = [...paginas.map(([, i]) => i.id), ...todosOsArtigos().map((a) => imagemDoArtigo(a).id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  it("o endereço muda quando o título muda", () => {
    const a = { slug: "x", titulo: "Um título", categoria: "c" };
    expect(caminhoDaImagem(imagemDoArtigo(a))).not.toBe(caminhoDaImagem(imagemDoArtigo({ ...a, titulo: "Outro título" })));
  });

  it("a página e o artigo declaram a própria imagem", () => {
    expect(ogDaPagina("/nexo/compras", "t", "d").images[0].url).toMatch(/^https:\/\/iagentics\.com\.br\/og\/nexo-compras\.jpg\?v=/);
    expect(ogDaPagina("/en/nexo/demo", "t", "d", "en").images[0].url).toContain("/og/en-nexo-demo.jpg");
    expect(ogDaPagina("/", "t", "d").images[0].url).toBe("https://iagentics.com.br/opengraph-image");
    const [artigo] = todosOsArtigos();
    expect(ogDoArtigo(artigo, "t", "d", artigo.data).images[0].url).toContain(`/og/artigo-${artigo.slug}.jpg`);
  });

  it("toda foto existe e toda ferramenta tem cartão", () => {
    for (const { arquivo } of Object.values(FOTOS)) expect(existsSync(arquivo), arquivo).toBe(true);
    for (const arquivo of CAPAS) expect(existsSync(arquivo), arquivo).toBe(true);
    for (const [rota, i] of paginas) {
      if (i.modelo === "ferramenta") expect(cartaoDa(i.id)?.linhas.length, rota).toBeGreaterThan(2);
      if (i.modelo === "produto") expect(FOTOS[i.id], rota).toBeTruthy();
    }
  });

  it("o cartão da calculadora e a FAQ mostram a mesma conta", () => {
    const [r] = calcular({ ano: 2027, reducao: 0, compradorCredita: true, cbsRef: CBS_REFERENCIA, ibsRef: IBS_REFERENCIA, vezesPorAno: null, cotacoes: [{ nome: "", regime: "regular", valor: 10_000, percentualSimples: null }] }).resultados;
    expect(cartaoDa("calculadora-reforma")!.linhas.map((l) => l.valor)).toEqual([reais(r.valor), reais(r.credito), reais(r.liquido)]);
    const plano = (t: string) => t.replace(/\s/g, " ");
    for (const n of [r.valor, r.credito, r.liquido]) expect(plano(reforma.faq[0].resposta)).toContain(plano(reais(n)));
  });
});
