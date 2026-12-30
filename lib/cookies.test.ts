import { describe, expect, it } from "vitest";
import { cookiesDoGa, rotaComMedicao } from "./cookies";

describe("cookies de medição", () => {
  it("acha só os cookies do Google Analytics", () => {
    expect(cookiesDoGa("_ga=GA1.1.1.2; _ga_G3SL968DW0=GS2.1; _gid=x; tema=escuro; _gale=1")).toEqual(["_ga", "_ga_G3SL968DW0", "_gid"]);
    expect(cookiesDoGa("")).toEqual([]);
  });

  it("não mede nem pergunta em /app e /admin", () => {
    expect(["/", "/en", "/cursos", "/administracao"].every(rotaComMedicao)).toBe(true);
    expect([null, "/admin", "/admin/cursos", "/app"].some(rotaComMedicao)).toBe(false);
  });
});
