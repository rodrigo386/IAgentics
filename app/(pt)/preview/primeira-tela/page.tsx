import { metadataPrevia, PaginaHome } from "@/components/paginas/Home";

/* PRÉVIA (2026-12-30): a home com a primeira tela nova. Sem link no site; só é
   promovida com aprovação do Rodrigo. */
export const metadata = metadataPrevia("pt");

export default function Page() {
  return <PaginaHome lingua="pt" dividida />;
}
