---
titulo: "O que é cClassTrib e por que Compras precisa conferir"
tituloSeo: "O que é cClassTrib: guia para Compras | IAgentics"
descricao: "cClassTrib é o código que diz como o IBS e a CBS incidem em cada item da nota. Veja como ler, exemplos reais e o que conferir na nota de entrada."
slug: "o-que-e-cclasstrib"
data: 2026-11-19
autor: "Rodrigo Costa"
categoria: "Reforma Tributária"
produto: "nexo"
status: "publicado"
ordem: 2
faq:
  - pergunta: "O que é cClassTrib?"
    resposta: "É o código de classificação tributária do IBS e da CBS, com seis dígitos, informado em cada item da nota fiscal eletrônica. Ele diz qual tratamento o item recebe: tributação integral, alíquota reduzida, isenção, suspensão, diferimento e outros, com o fundamento legal de cada um."
  - pergunta: "Qual a diferença entre CST e cClassTrib?"
    resposta: "O CST (código de situação tributária) de IBS e CBS tem três dígitos e diz a situação geral, como 000 (tributação integral) ou 200 (alíquota reduzida). O cClassTrib detalha o caso dentro dessa situação, e os três primeiros dígitos dele repetem o CST: 200003 é um caso de alíquota reduzida, o da cesta básica."
  - pergunta: "Onde consultar a tabela de cClassTrib?"
    resposta: "A tabela oficial acompanha o Informe Técnico 2025.002, publicado no Portal da NF-e, e também pode ser consultada no portal da SVRS (Sefaz Virtual do Rio Grande do Sul). Ela muda com frequência. A calculadora da Receita Federal, de código aberto no GitHub, vincula NCMs e NBSs a cada classificação, mas pode estar atrás da versão mais recente da tabela."
  - pergunta: "O que acontece se o fornecedor usar o cClassTrib errado?"
    resposta: "O imposto da nota sai errado, para mais ou para menos, e o crédito de quem compra fica em risco. A calculadora da Receita recusa, por exemplo, item cujo NCM não está vinculado ao cClassTrib informado. Na nota de entrada, conferir o cClassTrib é conferir o crédito."
---

Toda nota fiscal emitida no novo sistema carrega, em cada item, um código de
seis dígitos que decide quanto IBS e CBS aquele item paga: o **cClassTrib**,
código de classificação tributária. Para quem vende, é obrigação de emissão.
Para quem compra, é onde mora o crédito: se o código estiver errado, o imposto
da nota está errado, e o crédito que a sua empresa espera recuperar também.

**Atualização de 29 de dezembro de 2026:** a cobrança da CBS e das novas
alíquotas do IBS passou para **1º de março de 2027**, por acordo homologado no
STF em 21 de dezembro (ADI 8053), ainda sujeito à confirmação do Plenário. De 1º
de janeiro a 28 de fevereiro, as notas do regime regular já devem destacar a CBS
de 10,4% e o IBS de 0,1% (com as reduções de cada item), como teste e sem
cobrança, segundo o
[comunicado da Receita e do Comitê Gestor](https://cgibs.gov.br/comite-gestor-do-ibs-e-receita-federal-emitem-comunicado-conjunto-sobre-adiamento-da-reforma-tributaria).
Use o prazo para revisar a classificação dos seus itens.

Duas mudanças pedem atenção em janeiro. O
[Informe Técnico 2025.002, versão 1.80](https://www.nfe.fazenda.gov.br/portal/listaConteudo.aspx?tipoConteudo=hXzemuyNHW4=),
publicado em 23 de dezembro, criou nove códigos de cClassTrib, entre eles o da
contranota de compra de produtor rural contribuinte (820010) e o da
incorporação de bem ao ativo imobilizado pelo fabricante (410038), com
implantação nos sistemas até 4 de janeiro de 2027. E a
[Nota Técnica 2025.002, versão 1.62](https://www.nfe.fazenda.gov.br/portal/listaConteudo.aspx?tipoConteudo=04BIflQt1aY=)
mantém a NF-e aceitando até 28 de fevereiro tanto a CBS de 0,9% (de 2026)
quanto a de 10,4% (de 2027). Nota autorizada, portanto, não garante alíquota
certa. Nesse período, o IBS e a CBS não entram no valor a pagar.

## Como ler um cClassTrib

O código tem duas partes. **Os três primeiros dígitos são o CST**, o código de
situação tributária do IBS e da CBS, que diz a situação geral do item. Os três
últimos detalham o caso dentro dessa situação. Na tabela da
[calculadora oficial da Receita Federal](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular),
todas as classificações vigentes seguem essa regra.

Alguns CSTs que aparecem com frequência em compras de empresa:

| CST | Situação |
|---|---|
| 000 | Tributação integral |
| 200 | Alíquota reduzida |
| 410 | Imunidade e não incidência |
| 550 | Suspensão |
| 620 | Tributação monofásica |

## Exemplos reais da tabela

Cinco classificações da tabela usada pela calculadora da Receita, com a
redução que cada uma aplica sobre a alíquota de IBS e CBS:

| cClassTrib | O que cobre | Redução |
|---|---|---|
| 000001 | Situações tributadas integralmente pelo IBS e pela CBS | nenhuma |
| 200052 | Prestação de serviços de profissões intelectuais | 30% |
| 200028 | Fornecimento dos serviços de educação (Anexo II) | 60% |
| 200035 | Produtos de higiene pessoal e limpeza (Anexo VIII) | 60% |
| 200003 | Produtos destinados à alimentação humana (Anexo I) | 100% |

A redução muda o preço que importa. Com a CBS de 10,5%, a referência
que o [Senado fixou para 2027](https://www2.camara.leg.br/legin/fed/ressen/2026/resolucao-61-10-dezembro-2026-800467-publicacaooriginal-182479-pl.html),
e o IBS de 18,7% estimado para 2033, um item de base R$ 1.000,00 paga R$ 292,00
de IBS e CBS sem redução, R$ 204,40 com 30% e R$ 116,80 com 60%. São
estimativas: o Senado fixa a referência de cada ano.

## Por que Compras precisa conferir

Cada classificação vale só para os itens vinculados a ela. A calculadora da
Receita recusa a nota quando o NCM do item não está ligado ao cClassTrib
informado, com o erro "NCM não vinculada à Classificação Tributária"
([exemplos da Receita](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/main/docs/exemplos.md)).
Na prática, isso dá três conferências na nota de entrada:

1. **O cClassTrib combina com o item?** Um sabonete com classificação de
   tributação integral está pagando imposto a mais, e o fornecedor pode estar
   cobrando isso no preço.
2. **A redução aplicada é a da classificação?** Redução errada, para mais
   ou para menos, deixa o imposto da nota errado, e o crédito da sua empresa
   passa a depender de uma correção do fornecedor.
3. **O código ainda é vigente?** A tabela muda. Entre outubro e dezembro de
   2026 saíram três versões do
   [Informe Técnico 2025.002](https://www.nfe.fazenda.gov.br/portal/listaConteudo.aspx?tipoConteudo=hXzemuyNHW4=),
   que a publica: 1.70, 1.71 e 1.80. A versão atual também pode ser consultada
   no [portal da SVRS](https://dfe-portal.svrs.rs.gov.br/CFF/ClassificacaoTributaria).

Para ver a classificação e a redução de um item, use a
[consulta de NCM na Reforma Tributária](/consulta-ncm-cclasstrib), feita com a
tabela da calculadora da Receita. Os nove códigos novos da versão 1.80 não aparecem
nessa busca por NCM: oito dependem do tipo de operação e não têm lista de NCM, e
o 510002 vale só para a declaração de importação (DUIMP), segundo o
[portal da SVRS](https://dfe-portal.svrs.rs.gov.br/CFF/ClassificacaoTributaria).

## O que pedir ao fornecedor

Na homologação ou na próxima cotação, peça ao fornecedor a classificação de
cada item que ele vende para você: NCM (ou NBS, no serviço), CST e cClassTrib.
Com essa lista, o cadastro de materiais ganha a coluna que vai dizer quanto de
crédito esperar de cada compra, e o [mapa de cotação](/artigos/o-que-e-mapa-de-cotacao)
passa a comparar o custo líquido.

Se o fornecedor for do Simples Nacional, a conta do crédito muda: veja
[como comparar cotações com fornecedor do Simples](/artigos/fornecedor-do-simples-na-reforma-tributaria)
e faça a conta com as suas cotações na
[calculadora de custo líquido](/reforma-tributaria-compras).

Até 2032 o ICMS segue na conta. Para ver quanto ele mudaria se IBS e CBS
entrarem na base, tema ainda em discussão, use a
[calculadora de ICMS com IBS e CBS](/ferramentas/icms-ibs-cbs).

<!-- faq -->
