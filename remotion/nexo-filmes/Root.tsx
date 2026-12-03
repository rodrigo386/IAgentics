import { Composition, staticFile } from "remotion";
import { nexo } from "@/lib/content";
import { nexoPaginas } from "@/lib/nexo-paginas";
import { FPS, FilmePassos, duracaoDoFilme, type PropsFilme } from "./FilmePassos";
import c1 from "./telas/compras-01.jpg";
import c2 from "./telas/compras-02.jpg";
import c3 from "./telas/compras-03.jpg";
import c4 from "./telas/compras-04.jpg";
import c5 from "./telas/compras-05.jpg";
import c6 from "./telas/compras-06.jpg";
import c7 from "./telas/compras-07.jpg";
import rVisao from "./telas/reports-visao.jpg";
import rCategorias from "./telas/reports-categorias.jpg";
import rFornecedores from "./telas/reports-fornecedores.jpg";
import rSala from "./telas/reports-sala.jpg";
import aCusto from "./telas/ativos-custo.jpg";
import aDesligamento from "./telas/ativos-desligamento.jpg";
import aLeasing from "./telas/ativos-leasing.jpg";
import aInsights from "./telas/ativos-insights.jpg";

/* Entrada própria (remotion/nexo-filmes/index.ts), separada do Root geral:
   `npm run video:render:nexo-passos` e `:nexo-ativos`. Os nomes dos capítulos
   vêm dos textos do site: mudou o nome de um passo, renderize de novo. */
/* No webpack do Remotion a importação de imagem é o endereço (string); os
   tipos do Next dizem StaticImageData, daí a conversão. */
const url = (m: unknown) => m as string;
const telasCompras = [c1, c2, c3, c4, c5, c6, c7].map(url);
const telasAtivos: Record<string, string> = { ativosCusto: url(aCusto), ativosDesligamento: url(aDesligamento), ativosLeasing: url(aLeasing), ativosInsights: url(aInsights) };

const compras: PropsFilme = {
  produto: "Nexo Compras",
  frase: nexoPaginas.home.itens[0].promessa,
  icone: staticFile("nexo-app-icon.svg"),
  capitulos: nexo.fluxo.passos.map((p, i) => ({ nome: p.nome.replace(" — ", ": "), tela: telasCompras[i] })),
};
const ativos: PropsFilme = {
  produto: "Nexo Gestão de Ativos",
  frase: nexoPaginas.home.itens[1].promessa,
  icone: staticFile("nexo-app-icon.svg"),
  capitulos: nexoPaginas.gestaoAtivos.telas.itens.map((i) => ({ nome: i.nome, tela: telasAtivos[i.tela] })),
};

/* Reports em tempo real: as quatro perguntas da seção são os capítulos. */
const telasReports = [rVisao, rCategorias, rFornecedores, rSala].map(url);
const reports: PropsFilme = {
  produto: "Nexo Compras",
  frase: nexoPaginas.compras.reports.frase,
  icone: staticFile("nexo-app-icon.svg"),
  capitulos: nexoPaginas.compras.reports.itens.map((i, n) => ({ nome: i.pergunta, tela: telasReports[n] })),
};

export function RootNexoFilmes() {
  return (
    <>
      <Composition id="nexo-compras-passos" component={FilmePassos} defaultProps={compras} durationInFrames={Math.round(duracaoDoFilme(compras.capitulos.length) * FPS)} fps={FPS} width={1920} height={1080} />
      <Composition id="nexo-reports" component={FilmePassos} defaultProps={reports} durationInFrames={Math.round(duracaoDoFilme(reports.capitulos.length) * FPS)} fps={FPS} width={1920} height={1080} />
      <Composition id="nexo-ativos-passos" component={FilmePassos} defaultProps={ativos} durationInFrames={Math.round(duracaoDoFilme(ativos.capitulos.length) * FPS)} fps={FPS} width={1920} height={1080} />
    </>
  );
}
