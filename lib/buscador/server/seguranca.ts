import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

/* Token de lead: e-mail + validade, assinado com HMAC. Vale 30 dias e só serve
   para liberar mais resultados e a RFQ. O limite de requisições por endereço
   é o do site (lib/assinatura/limite.ts), não um próprio. */

/** Token fixo do modo demonstração: não é segredo e só vale quando a busca é de mentira (ver `validarToken`). */
export const TOKEN_DEMO = 'demo';

const segredo = () => {
  const s = process.env.BUSCADOR_SECRET;
  if (!s || s.length < 32) throw new Error('Defina BUSCADOR_SECRET com pelo menos 32 caracteres.');
  return s;
};
const b64 = (s: string) => Buffer.from(s).toString('base64url');

export function emitirToken(email: string, demo: boolean, dias = 30): string {
  if (demo) return TOKEN_DEMO;
  const corpo = b64(JSON.stringify({ e: email.toLowerCase(), x: Date.now() + dias * 86400000 }));
  const assinatura = createHmac('sha256', segredo()).update(corpo).digest('base64url');
  return `${corpo}.${assinatura}`;
}

export function validarToken(token: string | undefined, demo: boolean): { email: string } | null {
  if (demo) return token === TOKEN_DEMO ? { email: '' } : null;
  if (!token || !token.includes('.')) return null;
  const [corpo, assinatura] = token.split('.');
  const esperado = createHmac('sha256', segredo()).update(corpo).digest('base64url');
  const a = Buffer.from(assinatura ?? '');
  const b = Buffer.from(esperado);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const { e, x } = JSON.parse(Buffer.from(corpo, 'base64url').toString());
    return typeof e === 'string' && typeof x === 'number' && x > Date.now() ? { email: e } : null;
  } catch {
    return null;
  }
}
