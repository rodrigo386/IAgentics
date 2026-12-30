import { todosOsArtigos } from "@/lib/artigos";
import { desenharImagem } from "@/lib/og/desenho";
import { imagemDoArtigo, IMAGENS_DE_PAGINA } from "@/lib/og/imagens";

/**
 * As imagens de compartilhamento, em /og/<id>.jpg. Todas nascem no build, uma
 * por página da lista e uma por artigo publicado; qualquer outro endereço é 404.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const todas = () => [...Object.values(IMAGENS_DE_PAGINA), ...todosOsArtigos().map(imagemDoArtigo)];

export function generateStaticParams() {
  return todas().map((i) => ({ arquivo: `${i.id}.jpg` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ arquivo: string }> }) {
  const { arquivo } = await params;
  const imagem = todas().find((i) => `${i.id}.jpg` === arquivo);
  if (!imagem) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(await desenharImagem(imagem)), { headers: { "Content-Type": "image/jpeg" } });
}
