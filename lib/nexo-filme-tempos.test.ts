import { describe, expect, it } from "vitest";
import { nexo } from "@/lib/content";
import { nexo as nexoEn } from "@/lib/content-en/nexo";
import { duracaoDoFilme, inicioDoCapitulo } from "@/lib/nexo-filme-tempos";

describe("filme do passo a passo do Nexo Compras", () => {
  it("cada passo da página começa no segundo em que o capítulo começa no filme", () => {
    expect(nexo.fluxo.passos.map((p) => p.inicio)).toEqual(nexo.fluxo.passos.map((_, i) => inicioDoCapitulo(i)));
  });
  it("a duração escrita na legenda é a do filme, nos dois idiomas", () => {
    const segundos = Math.round(duracaoDoFilme(nexo.fluxo.passos.length));
    expect(nexo.fluxo.video.legenda).toContain(`${segundos} s`);
    expect(nexoEn.fluxo.video.legenda).toContain(`${segundos} s`);
  });
});
