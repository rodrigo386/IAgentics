import { Composition, staticFile } from "remotion";
import { nexo, solutions } from "@/lib/content";
import { nexoPaginas } from "@/lib/nexo-paginas";
import { FPS, FilmePassos, duracaoDoFilme, type PropsFilme } from "./FilmePassos";
import c1 from "./telas/compras-01.jpg";
import c2 from "./telas/compras-02.jpg";
import c3 from "./telas/compras-03.jpg";
import c4 from "./telas/compras-04.jpg";
import c5 from "./telas/compras-05.jpg";
import c6 from "./telas/compras-06.jpg";
import c7 from "./telas/compras-07.jpg";
import q01 from "./painel/q01.jpg";
import q02 from "./painel/q02.jpg";
import q03 from "./painel/q03.jpg";
import q04 from "./painel/q04.jpg";
import q05 from "./painel/q05.jpg";
import q06 from "./painel/q06.jpg";
import q07 from "./painel/q07.jpg";
import q08 from "./painel/q08.jpg";
import q09 from "./painel/q09.jpg";
import q10 from "./painel/q10.jpg";
import q11 from "./painel/q11.jpg";
import k01 from "./copiloto/q01.jpg";
import k02 from "./copiloto/q02.jpg";
import k03 from "./copiloto/q03.jpg";
import k04 from "./copiloto/q04.jpg";
import k05 from "./copiloto/q05.jpg";
import h1 from "./capa/c01.jpg";
import h4 from "./capa/c04.jpg";
import h5 from "./capa/c05.jpg";
import h6 from "./capa/c06.jpg";
import hCusto from "./capa/a-custo.jpg";
import hLeasing from "./capa/a-leasing.jpg";
import hDesligamento from "./capa/a-desligamento.jpg";
import { FilmeCapa, roteiroAtivos, roteiroCompras } from "./FilmeCapa";
import { DURACAO_CAPA } from "@/lib/nexo-capa-tempos";
import { FilmeMontagem, duracaoDaMontagem, type PropsMontagem } from "./FilmeMontagem";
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
  frase: solutions.nexo.frentes[0].promessa,
  icone: staticFile("nexo-app-icon.svg"),
  capitulos: nexo.fluxo.passos.map((p, i) => ({ nome: p.nome.replace(" — ", ": "), tela: telasCompras[i] })),
};
const ativos: PropsFilme = {
  produto: "Nexo Gestão de Ativos",
  frase: solutions.nexo.frentes[1].promessa,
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

/* A MIA montando o painel: onze capturas reais em sequência. */
const painel: PropsMontagem = {
  quadros: [q01, q02, q03, q04, q05, q06, q07, q08, q09, q10, q11].map(url),
  frase: nexoPaginas.compras.reports.painel.frase,
  pronto: nexoPaginas.compras.reports.painel.pronto,
};

/* O copiloto da Gestão de Ativos respondendo: cinco capturas reais, uma por
   pergunta, com mais tempo por quadro para dar leitura. */
const PASSO_COPILOTO = 2.6;
const copiloto: PropsMontagem = {
  quadros: [k01, k02, k03, k04, k05].map(url),
  frase: nexoPaginas.gestaoAtivos.copiloto.frase,
  pronto: nexoPaginas.gestaoAtivos.copiloto.pronto,
  rotulo: "IA",
  passo: PASSO_COPILOTO,
};

/* O filme da capa: quatro capturas reais com cursor, cliques e avisos
   desenhados por cima. As capturas vêm em 1x; as de `capa/` são as mesmas
   ampliadas para o dobro com nitidez, porque a câmera se aproxima. Os avisos e o texto digitado vêm do site. */
const capa = { roteiro: roteiroCompras({ requisicao: url(h1), propostas: url(h4), mapa: url(h5), selecao: url(h6) }, nexoPaginas.compras.heroFilme.avisos, nexoPaginas.compras.heroFilme.digitado) };
const capaAtivos = { roteiro: roteiroAtivos({ custo: url(hCusto), leasing: url(hLeasing), desligamento: url(hDesligamento) }, nexoPaginas.gestaoAtivos.heroFilme.avisos) };

export function RootNexoFilmes() {
  return (
    <>
      <Composition id="nexo-capa" component={FilmeCapa} defaultProps={capa} durationInFrames={Math.round(DURACAO_CAPA * FPS)} fps={FPS} width={1600} height={900} />
      <Composition id="nexo-capa-ativos" component={FilmeCapa} defaultProps={capaAtivos} durationInFrames={Math.round(DURACAO_CAPA * FPS)} fps={FPS} width={1600} height={900} />
      <Composition id="nexo-compras-passos" component={FilmePassos} defaultProps={compras} durationInFrames={Math.round(duracaoDoFilme(compras.capitulos.length) * FPS)} fps={FPS} width={1920} height={1080} />
      <Composition id="nexo-reports" component={FilmePassos} defaultProps={reports} durationInFrames={Math.round(duracaoDoFilme(reports.capitulos.length) * FPS)} fps={FPS} width={1920} height={1080} />
      <Composition id="nexo-painel" component={FilmeMontagem} defaultProps={painel} durationInFrames={Math.round(duracaoDaMontagem(painel.quadros.length) * FPS)} fps={FPS} width={1920} height={1080} />
      <Composition id="nexo-copiloto" component={FilmeMontagem} defaultProps={copiloto} durationInFrames={Math.round(duracaoDaMontagem(copiloto.quadros.length, PASSO_COPILOTO) * FPS)} fps={FPS} width={1920} height={1080} />
      <Composition id="nexo-ativos-passos" component={FilmePassos} defaultProps={ativos} durationInFrames={Math.round(duracaoDoFilme(ativos.capitulos.length) * FPS)} fps={FPS} width={1920} height={1080} />
    </>
  );
}
