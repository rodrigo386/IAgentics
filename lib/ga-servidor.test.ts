import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { clienteGa, enviarCompraGa, lerReferencia, referenciaComGa } = await import("./ga-servidor");

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("compra no Google Analytics", () => {
  it("lê o código do navegador no cookie _ga", () => {
    expect(clienteGa("a=1; _ga=GA1.1.123456.1700000000; _ga_X=GS1.1")).toBe("123456.1700000000");
    expect(clienteGa("_ga_X=GS1.1.9.9")).toBeUndefined();
    expect(clienteGa(null)).toBeUndefined();
  });

  it("leva o código junto do id e devolve os dois", () => {
    expect(lerReferencia(referenciaComGa("abc", "1.2"))).toEqual({ id: "abc", cliente: "1.2" });
    expect(lerReferencia(referenciaComGa("abc"))).toBeNull();
  });

  it("sem a chave não envia nada", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    vi.stubEnv("GA_API_SECRET", "");
    await enviarCompraGa({ cliente: "1.2", id: "abc", valorCentavos: 4990 });
    expect(f).not.toHaveBeenCalled();
  });

  it("com a chave envia valor em reais", async () => {
    const f = vi.fn().mockResolvedValue({});
    vi.stubGlobal("fetch", f);
    vi.stubEnv("GA_API_SECRET", "teste");
    await enviarCompraGa({ cliente: "1.2", id: "abc", valorCentavos: 4990 });
    expect(JSON.parse(f.mock.calls[0][1].body).events[0].params).toEqual({ transaction_id: "abc", currency: "BRL", value: 49.9 });
  });
});
