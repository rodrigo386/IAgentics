import { describe, expect, it } from "vitest";
import { linkCopiado, textoIcms, textoNcm } from "./copiar-resultado";
import { calcularIcms } from "./ferramentas/icms";

describe("texto de copiar resultado", () => {
  it("marca o endereço sem perder o NCM", () => {
    expect(linkCopiado("/consulta-ncm-cclasstrib?ncm=10063021")).toBe(
      "https://iagentics.com.br/consulta-ncm-cclasstrib?ncm=10063021&utm_source=copia&utm_medium=compartilhamento",
    );
  });
  it("mantém o condicional do ICMS", () => {
    const x = { valor: 1000, icms: 18, cbs: 8.8, ibs: 0.1 };
    const texto = textoIcms({ ano: 2027, ...x, ...calcularIcms(x) });
    expect(texto).toContain("se IBS e CBS entrarem na base");
    expect(texto).toContain("/ferramentas/icms-ibs-cbs?utm_source=copia");
  });
  it("diz quando o NCM não tem redução", () => {
    const texto = textoNcm({ ncm: "8471.30.12", codigo: "84713012", descricao: "Notebook", tratamentos: [], integral: { cClassTrib: "000001", cst: "000" }, seletivo: false, caminho: "/consulta-ncm-cclasstrib" });
    expect(texto).toContain("Sem redução na tabela: cClassTrib 000001 (CST 000)");
    expect(texto).toContain("não aparece na lista");
  });
});
