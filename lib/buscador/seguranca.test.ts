import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

let s: typeof import("./server/seguranca");
beforeAll(async () => {
  process.env.BUSCADOR_SECRET = "x".repeat(40);
  s = await import("./server/seguranca");
});

describe("token do cadastro", () => {
  it("assinado, volta o e-mail em minúscula", () => {
    const t = s.emitirToken("Ana@Empresa.com.br", false);
    expect(s.validarToken(t, false)).toEqual({ email: "ana@empresa.com.br" });
  });
  it("adulterado, expirado ou sem ponto não vale", () => {
    const t = s.emitirToken("ana@empresa.com.br", false);
    const [corpo, assinatura] = t.split(".");
    const forjado = Buffer.from(JSON.stringify({ e: "outra@empresa.com.br", x: Date.now() + 1e9 })).toString("base64url");
    expect(s.validarToken(`${forjado}.${assinatura}`, false)).toBeNull();
    expect(s.validarToken(`${corpo}.x${assinatura}`, false)).toBeNull();
    expect(s.validarToken("semponto", false)).toBeNull();
    expect(s.validarToken(undefined, false)).toBeNull();
    const vencido = s.emitirToken("ana@empresa.com.br", false, -1);
    expect(s.validarToken(vencido, false)).toBeNull();
  });
  it("o token de demonstração só vale na demonstração", () => {
    expect(s.emitirToken("a@b.com", true)).toBe("demo");
    expect(s.validarToken("demo", true)).not.toBeNull();
    expect(s.validarToken("demo", false)).toBeNull();
    expect(s.validarToken("qualquer", true)).toBeNull();
  });
  it("sem segredo longo, emitir falha em vez de assinar com nada", async () => {
    const antigo = process.env.BUSCADOR_SECRET;
    process.env.BUSCADOR_SECRET = "curto";
    expect(() => s.emitirToken("a@b.com", false)).toThrow(/BUSCADOR_SECRET/);
    process.env.BUSCADOR_SECRET = antigo;
  });
});
