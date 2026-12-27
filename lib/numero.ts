/**
 * Regra 20 (2026-12-27): a pessoa digita o número do jeito dela e o site limpa
 * depois. Lê "R$ 1.234,56", "1234.56", "1 300", "12%", "-50,00" e "(50,00)".
 * Vazio ou lixo devolve null.
 *
 * Nasceu no Raio-X do gasto (2026-12-03) e passou a valer para todas as
 * calculadoras: cada uma tinha a sua versão, e duas liam "1.300" como 1,3.
 */
export function numeroBr(bruto: string): number | null {
  let s = bruto.replace(/R\$|%|[\s\u00a0\u202f']/g, "").replace(/^\+/, "");
  if (!s) return null;
  let neg = false;
  if (/^\(.*\)$/.test(s)) {
    neg = true;
    s = s.slice(1, -1);
  }
  if (/^[-\u2212]/.test(s)) {
    neg = true;
    s = s.slice(1);
  }
  if (!/^[\d.,]+$/.test(s)) return null;
  const virg = s.lastIndexOf(",");
  const pto = s.lastIndexOf(".");
  if (virg >= 0 && pto >= 0) {
    // O último separador é o decimal.
    s = virg > pto ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (virg >= 0) {
    s = s.replace(",", ".");
  } else if (pto >= 0) {
    // Só ponto: "1.300" e "12.345.678" são milhares; "1300.50", "0.5" e "0.125" são decimais.
    s = /^[1-9]\d{0,2}(\.\d{3})+$/.test(s) ? s.replace(/\./g, "") : s;
  }
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return neg ? -n : n;
}
