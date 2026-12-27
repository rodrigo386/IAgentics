import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { borrao } from "./borroes";

/* Imagem nova sem a versão borrada não dá erro: só aparece de repente na tela.
   Quem acusa é este teste. O conserto é `node scripts/borroes.mjs`. */
test("toda foto, capa e tela do site tem a versão borrada", () => {
  const fotos = ["vitrine", "academy", "nexo/telas", "depoimentos"].flatMap((pasta) =>
    readdirSync(`public/${pasta}`)
      .filter((arquivo) => arquivo.endsWith(".jpg"))
      .map((arquivo) => `/${pasta}/${arquivo}`),
  );
  expect(fotos.length).toBeGreaterThan(0);
  expect(fotos.filter((foto) => !("placeholder" in borrao(foto)))).toEqual([]);
});
