'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { X } from '@phosphor-icons/react';
import { BotaoCopiar } from '@/components/ui/BotaoCopiar';
import { BotaoStatus } from '@/components/ui/BotaoStatus';
import { CheckDesenhado } from '@/components/ui/CheckDesenhado';
import { NumeroVivo } from '@/components/ui/NumeroVivo';
import { ErroCampo, useErrosPacientes } from '@/components/ui/erros';
import { menosMovimento } from '@/lib/movimento';
import { numeroBr } from '@/lib/numero';
import type { BuscaInput, BuscaResultado, BuscadorApi, Fornecedor, RfqResultado } from '@/lib/buscador/types';
import {
  brl, emailCorporativo, formatarCnae, formatarCnpj, gerarCsv, pct, ROTULO_PAPEL, ROTULO_PORTE, ROTULO_REGIME, UFS,
} from '@/lib/buscador/format';
import s from './buscador.module.css';

const CHAVE_TOKEN = 'iagentics_buscador_token';
const lerToken = () => { try { return localStorage.getItem(CHAVE_TOKEN) ?? undefined; } catch { return undefined; } };
const gravarToken = (t: string) => { try { localStorage.setItem(CHAVE_TOKEN, t); } catch { /* sem storage */ } };

const EXEMPLOS: { rotulo: string; produto: string; uf: string; municipio?: string; valor: number }[] = [
  { rotulo: 'Parafuso sextavado', produto: 'Parafuso sextavado M8 zincado', uf: 'SP', municipio: 'Jundiaí', valor: 10000 },
  { rotulo: 'Luva de segurança', produto: 'Luva de segurança nitrílica', uf: 'SP', municipio: 'Campinas', valor: 25000 },
  { rotulo: 'Café para copa', produto: 'Café torrado e moído 500 g', uf: 'MG', valor: 6000 },
  { rotulo: 'Limpeza predial', produto: 'Serviço de limpeza predial', uf: 'SP', municipio: 'Jundiaí', valor: 48000 },
];

const PASSOS = [
  'A MIA interpreta o item',
  'Mapeia as atividades CNAE de quem fornece',
  'Consulta a base aberta do CNPJ',
  'Checa sanções no CEIS, CNEP e lista suja',
  'Calcula o crédito de CBS e IBS de 2027',
  'Ordena pelo score de aderência',
];

const formatarCodigo = (c?: string) =>
  !c ? '' : c.length === 8 ? `${c.slice(0, 4)}.${c.slice(4, 6)}.${c.slice(6)}` : c.length === 9 ? `${c.slice(0, 1)}.${c.slice(1, 5)}.${c.slice(5, 7)}.${c.slice(7)}` : c;

/** O valor escrito do jeito que a pessoa quiser ("10.000,00", "10 000", "R$ 10000"). Zero, negativo ou texto: nada. */
const valorDe = (texto: string) => { const n = numeroBr(texto); return n !== null && n > 0 ? n : undefined; };
const escreverValor = (n?: number) => (n ? n.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '');

type CampoBusca = 'produto' | 'uf' | 'valor' | 'tipos';
const conferirBusca = (campo: CampoBusca, v: string) => {
  if (campo === 'produto') return v.trim().length < 3 && 'Descreva o item com pelo menos 3 letras.';
  if (campo === 'uf') return !v && 'Escolha o estado.';
  if (campo === 'valor') return v.trim() !== '' && !valorDe(v) && 'Escreva um valor em reais, como 10.000.';
  return !v && 'Marque fabricantes, distribuidores ou os dois.';
};

interface Props {
  api: BuscadorApi;
  /** Busca executada ao abrir (útil para landing pages e para o protótipo). */
  buscaInicial?: BuscaInput;
  /** Link do CTA do Nexo no rodapé. */
  linkNexo?: string;
}

export default function Buscador({ api, buscaInicial, linkNexo = '/nexo/compras' }: Props) {
  const [form, setForm] = useState<BuscaInput>(buscaInicial ?? {
    produto: '', uf: '', municipio: '', valor: undefined, tipos: { fabricantes: true, distribuidores: true }, incluirMicro: false,
  });
  const [municipios, setMunicipios] = useState<string[]>([]);
  const [resultado, setResultado] = useState<BuscaResultado | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [passo, setPasso] = useState(0);
  const [erro, setErro] = useState('');
  const { erros, campo, idDe, marcar, limpar, conferirTudo } = useErrosPacientes<CampoBusca>(conferirBusca);
  const [valorTexto, setValorTexto] = useState(() => escreverValor(buscaInicial?.valor));
  const [token, setToken] = useState<string | undefined>(undefined);
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const [rfqAberta, setRfqAberta] = useState(false);
  const [aviso, setAviso] = useState('');
  const resRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setToken(lerToken()); }, []);

  useEffect(() => {
    if (!form.uf) { setMunicipios([]); return; }
    let vivo = true;
    api.municipios(form.uf).then(l => { if (vivo) setMunicipios(l); }).catch(() => setMunicipios([]));
    return () => { vivo = false; };
  }, [form.uf, api]);

  useEffect(() => {
    if (buscaInicial) void buscar(buscaInicial, lerToken(), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function buscar(entrada: BuscaInput, tk = token, rolar = true) {
    setErro(''); setAviso(''); setCarregando(true); setPasso(0);
    const reduzido = menosMovimento();
    const timer = setInterval(() => setPasso(p => Math.min(p + 1, PASSOS.length - 1)), reduzido ? 99999 : 420);
    try {
      const r = await api.buscar({ ...entrada, municipio: entrada.municipio || undefined, leadToken: tk });
      setResultado(r);
      setSelecionados(new Set(r.fornecedores.filter(f => !f.bloqueado && f.sancoes.status !== 'sancionado').slice(0, 5).map(f => f.cnpj)));
      if (rolar) requestAnimationFrame(() => resRef.current?.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'start' }));
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível buscar agora.');
    } finally {
      clearInterval(timer); setCarregando(false);
    }
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro('');
    const tipos = form.tipos.fabricantes || form.tipos.distribuidores ? 'sim' : '';
    if (conferirTudo(e.currentTarget, { produto: form.produto, uf: form.uf, valor: valorTexto, tipos })) return;
    void buscar({ ...form, codigoConfirmado: undefined });
  }

  function exemplo(i: number) {
    const ex = EXEMPLOS[i];
    const novo: BuscaInput = { ...form, produto: ex.produto, uf: ex.uf, municipio: ex.municipio ?? '', valor: ex.valor };
    setForm(novo);
    setValorTexto(escreverValor(ex.valor));
    limpar();
    void buscar(novo);
  }

  async function aoCadastrar(t: string) {
    gravarToken(t); setToken(t);
    await buscar({ ...form, codigoConfirmado: resultado?.classificacao.origem === 'usuario' ? resultado.classificacao.codigo : undefined }, t, false);
  }

  function exportar() {
    if (!resultado) return;
    if (!api.podeBaixarArquivo) { setAviso('No site, este botão baixa a planilha CSV com os fornecedores liberados.'); return; }
    const blob = new Blob([gerarCsv(resultado.fornecedores)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'fornecedores-iagentics.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const liberados = resultado?.fornecedores.filter(f => !f.bloqueado) ?? [];
  const bloqueados = resultado?.fornecedores.filter(f => f.bloqueado) ?? [];
  const cadastrado = !!token;
  const set = <K extends keyof BuscaInput>(k: K, v: BuscaInput[K]) => setForm(f => ({ ...f, [k]: v }));
  const marcarTipo = (tipo: keyof BuscaInput['tipos'], sim: boolean) => {
    set('tipos', { ...form.tipos, [tipo]: sim });
    if (sim) marcar('tipos', null);
  };
  const campoValor = campo('valor', 'bf-valor-ajuda');

  return (
    <div className={s.root}>
      <header className={s.band}>
        <div className={s.bandInner}>
          <p className={s.crumb}>IAgentics · Ferramentas gratuitas de compras</p>
          <h1 className={s.title}>Buscador de fornecedores</h1>
          <p className={s.lede}>
            Descreva o que você precisa comprar. A MIA encontra fabricantes e distribuidores ativos na Receita Federal,
            dá uma nota de aderência a cada um, checa sanções e mostra quanto de crédito de CBS e IBS cada regime gera em 2027.
          </p>
        </div>
      </header>

      <div className={s.layout}>
        <form className={s.formCol} onSubmit={enviar} noValidate>
          <div className={s.panel}>
            <label className={s.label} htmlFor="bf-produto">O que você precisa comprar?</label>
            <input id="bf-produto" name="produto" className={s.input} value={form.produto} maxLength={300}
              placeholder="Ex.: parafuso sextavado M8, 7318.15.00 ou limpeza predial"
              {...campo('produto', 'bf-produto-ajuda')} onChange={e => set('produto', e.target.value)} />
            <ErroCampo id={idDe('produto')} className={s.fieldError}>{erros.produto}</ErroCampo>
            <p className={s.hint} id="bf-produto-ajuda">Texto livre, NCM (mercadoria) ou NBS (serviço).</p>

            <div className={s.row2}>
              <div>
                <label className={s.label} htmlFor="bf-uf">Estado</label>
                <select id="bf-uf" name="uf" className={s.input} value={form.uf}
                  {...campo('uf')} onChange={e => setForm(f => ({ ...f, uf: e.target.value, municipio: '' }))}>
                  <option value="">Selecione</option>
                  {UFS.map(([sigla, nome]) => <option key={sigla} value={sigla}>{sigla} · {nome}</option>)}
                </select>
                <ErroCampo id={idDe('uf')} className={s.fieldError}>{erros.uf}</ErroCampo>
              </div>
              <div>
                <label className={s.label} htmlFor="bf-mun">Município <span className={s.opt}>(opcional)</span></label>
                <select id="bf-mun" className={s.input} value={form.municipio ?? ''} disabled={!form.uf}
                  onChange={e => set('municipio', e.target.value)}>
                  <option value="">{form.uf ? 'Todo o estado' : 'Escolha a UF'}</option>
                  {municipios.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>

            <label className={s.label} htmlFor="bf-valor">Valor da compra <span className={s.opt}>(opcional)</span></label>
            <div className={s.money}>
              <span>R$</span>
              <input id="bf-valor" name="valor" className={s.input} inputMode="decimal" autoComplete="off" placeholder="10.000"
                value={valorTexto} {...campoValor}
                onChange={e => { setValorTexto(e.target.value); set('valor', valorDe(e.target.value)); }}
                onBlur={e => { campoValor.onBlur(e); if (form.valor) setValorTexto(escreverValor(form.valor)); }} />
            </div>
            <ErroCampo id={idDe('valor')} className={s.fieldError}>{erros.valor}</ErroCampo>
            <p className={s.hint} id="bf-valor-ajuda">Usado no cálculo do crédito de CBS/IBS. Sem valor, usamos R$ 10.000.</p>

            <fieldset className={s.checks}>
              <legend className={s.label}>Quem pode fornecer</legend>
              <label className={s.check}><input type="checkbox" name="tipos" checked={form.tipos.fabricantes}
                aria-invalid={Boolean(erros.tipos)} aria-describedby={erros.tipos ? idDe('tipos') : undefined}
                onChange={e => marcarTipo('fabricantes', e.target.checked)} /> Fabricantes</label>
              <label className={s.check}><input type="checkbox" checked={form.tipos.distribuidores}
                aria-invalid={Boolean(erros.tipos)}
                onChange={e => marcarTipo('distribuidores', e.target.checked)} /> Distribuidores e atacadistas</label>
              <ErroCampo id={idDe('tipos')} className={s.fieldError}>{erros.tipos}</ErroCampo>
              <label className={s.check}><input type="checkbox" checked={form.incluirMicro}
                onChange={e => set('incluirMicro', e.target.checked)} /> Incluir microempresas e MEI</label>
            </fieldset>

            <BotaoStatus className={s.primary} estado={carregando ? 'enviando' : 'parado'}
              textos={{ parado: 'Buscar fornecedores', enviando: 'Buscando fornecedores', feito: 'Buscar fornecedores' }} />
            {erro && <p className={s.error} role="alert">{erro}</p>}

            <div className={s.examples}>
              <span>Experimente:</span>
              {EXEMPLOS.map((ex, i) => (
                <button key={ex.rotulo} type="button" className={s.exBtn} onClick={() => exemplo(i)} disabled={carregando}>{ex.rotulo}</button>
              ))}
            </div>
          </div>
          <p className={s.privacy}>
            Usamos a base aberta do CNPJ, publicada pela Receita Federal. O texto do item vai para a MIA (modelo Claude, da Anthropic)
            só para identificar a atividade de quem fornece. A busca não fica associada a você sem cadastro.
          </p>
        </form>

        <section className={s.resCol} ref={resRef} aria-live="polite" aria-busy={carregando}>
          {carregando && <Carregando passo={passo} />}
          {!carregando && !resultado && <Vazio onExemplo={exemplo} />}
          {!carregando && resultado && (
            <>
              <Resumo r={resultado} onTrocarCodigo={c => void buscar({ ...form, codigoConfirmado: c }, token, false)} />
              {resultado.demo && (
                <p className={s.notice} role="note">
                  Modo demonstração: as empresas, os CNPJs e os contatos abaixo são fictícios. A busca real usa a base aberta do CNPJ e ainda não está no ar.
                </p>
              )}
              <Tributos r={resultado} />

              <div className={s.listHead}>
                <h2 className={s.h2}>
                  {resultado.total === 0 ? 'Nenhum fornecedor encontrado' : `${liberados.length} melhores de ${resultado.total.toLocaleString('pt-BR')} encontrados`}
                </h2>
                {resultado.total > 0 && <p className={s.muted}>Marque quem vai receber a cotação.</p>}
              </div>

              {resultado.total > 0 && (
                <div className={s.actionBar}>
                  <span className={s.muted}><NumeroVivo valor={selecionados.size} pulsa /> {selecionados.size === 1 ? 'selecionado' : 'selecionados'}</span>
                  <div className={s.actionBtns}>
                    <button className={s.secondary} type="button" onClick={exportar} disabled={!cadastrado}
                      title={cadastrado ? '' : 'Disponível após o cadastro'}>Exportar CSV</button>
                    <button className={s.primary} type="button" disabled={selecionados.size === 0} onClick={() => setRfqAberta(true)}>
                      Gerar RFQ com a MIA
                    </button>
                  </div>
                </div>
              )}
              {aviso && <p className={s.notice}>{aviso}</p>}
              {resultado.total === 0 && (
                <p className={s.empty}>Tente o estado inteiro, inclua microempresas ou descreva o item com outras palavras.</p>
              )}

              <ol className={`${s.list} filhos-em-ordem`}>
                {liberados.map((f, i) => (
                  <Linha key={f.cnpj} f={f} pos={i + 1} marcado={selecionados.has(f.cnpj)}
                    onMarcar={v => setSelecionados(prev => { const n = new Set(prev); if (v) n.add(f.cnpj); else n.delete(f.cnpj); return n; })} />
                ))}
              </ol>

              {bloqueados.length > 0 && !cadastrado && (
                <div className={s.locked}>
                  <ol className={s.list} aria-hidden="true">
                    {bloqueados.slice(0, 4).map((f, i) => <LinhaBloqueada key={f.cnpj} f={f} pos={liberados.length + i + 1} />)}
                  </ol>
                  <Cadastro api={api} restantes={Math.min(resultado.total, 25) - liberados.length} contexto={{ produto: form.produto, uf: form.uf, municipio: form.municipio }} onOk={aoCadastrar} />
                </div>
              )}


              <Rodape r={resultado} linkNexo={linkNexo} />
            </>
          )}
        </section>
      </div>

      {rfqAberta && resultado && (
        <Rfq api={api} r={resultado} token={token}
          fornecedores={liberados.filter(f => selecionados.has(f.cnpj))}
          onFechar={() => setRfqAberta(false)} />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */

function Carregando({ passo }: { passo: number }) {
  return (
    <div className={s.loading}>
      <h2 className={s.h2}>Montando sua lista de cotação</h2>
      <ol className={s.steps}>
        {PASSOS.map((p, i) => (
          <li key={p} className={i < passo ? s.stepDone : i === passo ? s.stepNow : s.step}>
            {i < passo && <CheckDesenhado size={16} circulo traco={2.4} />}
            {p}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Vazio({ onExemplo }: { onExemplo: (i: number) => void }) {
  return (
    <div className={s.emptyState}>
      <h2 className={s.h2}>Sua lista de cotação aparece aqui</h2>
      <ul className={s.promises}>
        <li><b>Score de 0 a 100</b> para cada fornecedor, com o motivo de cada ponto</li>
        <li><b>Sanções checadas</b> no CEIS, CNEP e na lista suja do trabalho escravo</li>
        <li><b>Crédito de CBS/IBS em 2027</b> por regime: regular, Simples e Simples por fora</li>
        <li><b>RFQ pronta</b>: a MIA escreve o e-mail de cotação para os escolhidos</li>
      </ul>
      <button type="button" className={s.secondary} onClick={() => onExemplo(0)}>Ver um exemplo</button>
    </div>
  );
}

function Resumo({ r, onTrocarCodigo }: { r: BuscaResultado; onTrocarCodigo: (c: string) => void }) {
  const [editando, setEditando] = useState(false);
  const [novo, setNovo] = useState('');
  /* Aceita o código com pontos e espaços; o que vale são os números. */
  const codigo = useErrosPacientes<'codigo'>((_, v) => { const n = v.replace(/\D/g, '').length; return n !== 8 && n !== 9 && 'O NCM tem 8 números e o NBS tem 9.'; });
  const c = r.classificacao;
  const local = r.regiao.municipio ? `${r.regiao.municipio} (${r.regiao.uf})` : r.regiao.uf;
  return (
    <div className={s.summary}>
      <p className={s.summaryLine}>
        <b>{r.produto}</b> em {local}
        {r.regiao.ampliada && <span className={s.muted}> · poucos no município, completamos com o estado</span>}
      </p>
      <div className={s.codeRow}>
        {c.codigo ? (
          <span className={s.code}>
            {c.tipoCodigo} {formatarCodigo(c.codigo)}
            {c.descricaoCodigo && <span className={s.codeDesc}> · {c.descricaoCodigo}</span>}
            <span className={c.origem === 'usuario' ? s.tagOk : s.tagMia}>{c.origem === 'usuario' ? 'confirmado' : 'sugerido pela MIA'}</span>
          </span>
        ) : (
          <span className={s.code}>Sem NCM/NBS identificado</span>
        )}
        {!editando && <button type="button" className={s.linkBtn} onClick={() => setEditando(true)}>{c.codigo ? 'Trocar código' : 'Informar código'}</button>}
        {editando && (
          <form className={s.codeForm} noValidate onSubmit={e => { e.preventDefault(); if (codigo.conferirTudo(e.currentTarget, { codigo: novo })) return; onTrocarCodigo(novo.replace(/\D/g, '')); setEditando(false); }}>
            <input className={s.input} name="codigo" inputMode="numeric" autoComplete="off" aria-label="Novo NCM ou NBS" placeholder="NCM 8 ou NBS 9 dígitos" value={novo} {...codigo.campo('codigo')} onChange={e => setNovo(e.target.value)} />
            <button className={s.secondary} type="submit">Aplicar</button>
            <ErroCampo id={codigo.idDe('codigo')} className={s.fieldError}>{codigo.erros.codigo}</ErroCampo>
          </form>
        )}
      </div>
      {c.alternativas.length > 0 && (
        <p className={s.muted}>Também pode ser: {c.alternativas.map(a => `${formatarCodigo(a.codigo)} (${a.descricao})`).join('; ')}</p>
      )}
      <div className={s.chips}>
        {r.atividades.map(a => (
          <span key={a.cnae} className={s.chip} title={a.descricao}>
            <b>{ROTULO_PAPEL[a.papel]}</b> {formatarCnae(a.cnae)} {a.descricao}
          </span>
        ))}
      </div>
    </div>
  );
}

function Tributos({ r }: { r: BuscaResultado }) {
  const t = r.tributos;
  const linhas = [
    { nome: 'Regime regular', d: t.regimes.regular, destaque: true },
    { nome: 'Simples que recolhe IBS/CBS por fora', d: t.regimes.simplesPorFora, destaque: false },
    { nome: 'Simples no DAS', d: t.regimes.simples, destaque: false },
  ];
  const max = t.valor;
  return (
    <div className={s.tax}>
      <h2 className={s.h2}>
        Numa compra de {brl(t.valor)}, o fornecedor do Simples gera {brl(t.regimes.simples.credito)} de crédito; o regular, {brl(t.regimes.regular.credito)}
      </h2>
      <p className={s.muted}>
        Para empatar no custo líquido, o fornecedor do Simples precisa dar <b className={s.ink}>{pct(t.regimes.simples.descontoEmpate)} de desconto</b>.
      </p>
      <div className={s.taxRows}>
        {linhas.map(l => (
          <div key={l.nome} className={s.taxRow}>
            <span className={s.taxName}>{l.nome}</span>
            <div className={s.taxTrack} aria-hidden="true">
              <div className={l.destaque ? s.taxNetStrong : s.taxNet} style={{ width: `${(l.d.custoLiquido / max) * 100}%` }} />
              <div className={s.taxCredit} style={{ width: `${(l.d.credito / max) * 100}%` }} />
            </div>
            <span className={s.taxVal}>{brl(l.d.custoLiquido)}<small>crédito {brl(l.d.credito)}</small></span>
          </div>
        ))}
      </div>
      <details className={s.details}>
        <summary>Premissas do cálculo</summary>
        <ul>{t.premissas.map(p => <li key={p}>{p}</li>)}</ul>
      </details>
    </div>
  );
}

function corScore(n: number) { return n >= 70 ? s.scoreHigh : n >= 45 ? s.scoreMid : s.scoreLow; }

function Linha({ f, pos, marcado, onMarcar }: { f: Fornecedor; pos: number; marcado: boolean; onMarcar: (v: boolean) => void }) {
  const sancionado = f.sancoes.status === 'sancionado';
  return (
    <li className={sancionado ? s.supBad : s.sup}>
      <label className={s.supCheck}>
        <input type="checkbox" checked={marcado} onChange={e => onMarcar(e.target.checked)} aria-label={`Selecionar ${f.razaoSocial}`} />
      </label>
      <div className={s.scoreBox}>
        <span className={s.pos}>{pos}º</span>
        <span className={`${s.scoreNum} ${corScore(f.score)}`}>{f.score}</span>
        <span className={s.scoreTrack}><span className={corScore(f.score)} style={{ width: `${f.score}%` }} /></span>
      </div>
      <div className={s.supMain}>
        <h3 className={s.supName}>{f.nomeFantasia || f.razaoSocial}</h3>
        <p className={s.supSub}>
          {f.nomeFantasia ? `${f.razaoSocial} · ` : ''}<span className={s.nowrap}>CNPJ {formatarCnpj(f.cnpj)}</span>
        </p>
        <div className={s.badges}>
          <span className={s.badge}>{ROTULO_PAPEL[f.papel]}</span>
          <span className={f.regime === 'regular' ? s.badgeOk : s.badgeWarn}>{ROTULO_REGIME[f.regime]}</span>
          <span className={s.badge}>{ROTULO_PORTE[f.porte]}</span>
          <span className={s.badge}>{Math.floor(f.anos)} anos</span>
          <span className={s.badge}>{f.municipio}{f.matriz ? '' : ' · filial'}</span>
          {f.sancoes.status === 'limpo' && <span className={s.badgeOk}>Sem sanções</span>}
          {f.sancoes.status === 'nao_verificado' && <span className={s.badge}>Sanções não verificadas</span>}
          {sancionado && <span className={s.badgeBad}>Sancionado: {f.sancoes.registros.map(r => r.cadastro).join(', ')}</span>}
        </div>
        <p className={s.cnae}>
          {f.cnaeAderente.principal ? 'Atividade principal' : 'Atividade secundária'}: {formatarCnae(f.cnaeAderente.cnae)} {f.cnaeAderente.descricao}
        </p>
        {f.contato && (
          <p className={s.contact}>
            {f.contato.telefone && <span className={s.nowrap}>{f.contato.telefone}</span>}
            {f.contato.email && <span>{f.contato.email}</span>}
          </p>
        )}
        <details className={s.details}>
          <summary>Por que {f.score} pontos</summary>
          <ul className={s.motivos}>
            {f.motivos.map(m => (
              <li key={m.texto}><span>{m.texto}</span><b>{m.pontos > 0 ? `+${m.pontos}` : m.pontos}</b></li>
            ))}
          </ul>
          {sancionado && f.sancoes.registros.map((r, i) => (
            <p key={i} className={s.error}>{r.cadastro}{r.orgao ? ` · ${r.orgao}` : ''}{r.fim ? ` · até ${r.fim.split('-').reverse().join('/')}` : ''}</p>
          ))}
        </details>
      </div>
      <div className={s.supCost}>
        <span className={s.muted}>Custo líquido</span>
        <b className={s.nowrap}>{brl(f.custo.custoLiquido)}</b>
        <span className={s.small}>crédito {brl(f.custo.credito)}</span>
        {f.custo.descontoEmpate > 0 && <span className={s.smallWarn}>empata com {pct(f.custo.descontoEmpate)} off</span>}
      </div>
    </li>
  );
}

function LinhaBloqueada({ f, pos }: { f: Fornecedor; pos: number }) {
  return (
    <li className={s.supLocked}>
      <span />
      <div className={s.scoreBox}>
        <span className={s.pos}>{pos}º</span>
        <span className={`${s.scoreNum} ${corScore(f.score)}`}>{f.score}</span>
      </div>
      <div className={s.supMain}>
        <span className={s.ghost} style={{ width: `${55 + (pos * 7) % 30}%` }} />
        <span className={s.ghostSm} />
        <div className={s.badges}>
          <span className={s.badge}>{ROTULO_PAPEL[f.papel]}</span>
          <span className={s.badge}>{f.municipio}</span>
        </div>
      </div>
      <span />
    </li>
  );
}

type CampoCadastro = 'nome' | 'email' | 'empresa';
const conferirCadastro = (campo: CampoCadastro, v: string) => {
  if (campo === 'email') return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'Escreva o e-mail completo, como nome@empresa.com.br.' : !emailCorporativo(v) && 'Use seu e-mail corporativo (não aceitamos Gmail, Hotmail e similares).';
  return v.trim().length < 2 && (campo === 'nome' ? 'Escreva o seu nome.' : 'Escreva o nome da empresa.');
};

function Cadastro({ api, restantes, contexto, onOk }: {
  api: BuscadorApi; restantes: number; contexto: { produto?: string; uf?: string; municipio?: string }; onOk: (t: string) => Promise<void>;
}) {
  const [d, setD] = useState({ nome: '', email: '', empresa: '', cargo: '', telefone: '', consentimento: false });
  const [erro, setErro] = useState('');
  const [semAceite, setSemAceite] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const { erros, campo, idDe, conferirTudo } = useErrosPacientes<CampoCadastro>(conferirCadastro);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro('');
    const form = e.currentTarget;
    const ruim = conferirTudo(form, { nome: d.nome, email: d.email, empresa: d.empresa });
    setSemAceite(!d.consentimento);
    if (!ruim && !d.consentimento) form.querySelector<HTMLInputElement>('[name="consentimento"]')?.focus();
    if (ruim || !d.consentimento) return;
    setEnviando(true);
    try {
      const { token } = await api.cadastrar({ ...d, cargo: d.cargo || undefined, telefone: d.telefone || undefined, contexto });
      await onOk(token);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível cadastrar.');
    } finally { setEnviando(false); }
  }

  return (
    <form className={s.gate} onSubmit={enviar} noValidate>
      <h3 className={s.gateTitle}>Libere mais {Math.max(restantes, 0)} fornecedores</h3>
      <p className={s.muted}>Com um cadastro gratuito você vê até 25 fornecedores com telefone e e-mail comercial, exporta a lista em CSV e a MIA escreve a RFQ.</p>
      <div className={s.gateGrid}>
        <div>
          <input className={s.input} id="bf-nome" name="nome" placeholder="Nome" autoComplete="name" value={d.nome} {...campo('nome')} onChange={e => setD({ ...d, nome: e.target.value })} />
          <ErroCampo id={idDe('nome')} className={s.fieldError}>{erros.nome}</ErroCampo>
        </div>
        <div>
          <input className={s.input} id="bf-email" name="email" type="email" placeholder="E-mail corporativo" autoComplete="email" value={d.email} {...campo('email')} onChange={e => setD({ ...d, email: e.target.value })} />
          <ErroCampo id={idDe('email')} className={s.fieldError}>{erros.email}</ErroCampo>
        </div>
        <div>
          <input className={s.input} id="bf-empresa" name="empresa" placeholder="Empresa" autoComplete="organization" value={d.empresa} {...campo('empresa')} onChange={e => setD({ ...d, empresa: e.target.value })} />
          <ErroCampo id={idDe('empresa')} className={s.fieldError}>{erros.empresa}</ErroCampo>
        </div>
        <input className={s.input} id="bf-cargo" placeholder="Cargo (opcional)" autoComplete="organization-title" value={d.cargo} onChange={e => setD({ ...d, cargo: e.target.value })} />
      </div>
      <label className={s.check}>
        <input type="checkbox" name="consentimento" checked={d.consentimento} aria-invalid={semAceite} aria-describedby={semAceite ? 'bf-aceite-erro' : undefined}
          onChange={e => { setD({ ...d, consentimento: e.target.checked }); if (e.target.checked) setSemAceite(false); }} />
        <span>
          Aceito que a IAgentics use estes dados para liberar a ferramenta e falar comigo sobre soluções de compras, conforme a LGPD e a{' '}
          <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a>.
        </span>
      </label>
      <ErroCampo id="bf-aceite-erro" className={s.fieldError}>{semAceite ? 'Marque a caixa acima para liberar a lista.' : undefined}</ErroCampo>
      <BotaoStatus className={s.primary} estado={enviando ? 'enviando' : 'parado'} textos={{ parado: 'Liberar lista completa', enviando: 'Liberando', feito: 'Lista liberada' }} />
      {erro && <p className={s.error} role="alert">{erro}</p>}
    </form>
  );
}

function Rfq({ api, r, fornecedores, token, onFechar }: {
  api: BuscadorApi; r: BuscaResultado; fornecedores: Fornecedor[]; token?: string; onFechar: () => void;
}) {
  const [d, setD] = useState({ quantidade: '', prazoEntrega: '', localEntrega: r.regiao.municipio ? `${r.regiao.municipio} (${r.regiao.uf})` : '', condicoes: '', empresaCompradora: '' });
  const [res, setRes] = useState<RfqResultado | null>(null);
  const [erro, setErro] = useState('');
  const [gerando, setGerando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  /** Voltar do texto pronto para os dados desliza no sentido contrário. */
  const [voltou, setVoltou] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  /* <dialog> nativo: prende o foco, Esc fecha, a página atrás fica inerte e o fundo escurece (`janela`, app/interacao.css). */
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) { d.showModal(); d.focus(); }
    return () => d?.close();
  }, []);
  const sair = () => dialog.current?.close();

  const texto = useMemo(() => res ? `Assunto: ${res.assunto}\n\n${res.corpo}` : '', [res]);

  async function gerar(e: FormEvent) {
    e.preventDefault();
    setErro(''); setGerando(true);
    try {
      setRes(await api.rfq({
        produto: r.produto, codigo: r.classificacao.codigo, ...d, leadToken: token,
        fornecedores: fornecedores.map(f => ({ razaoSocial: f.razaoSocial, regime: f.regime, papel: f.papel })),
      }));
    } catch (e) { setErro(e instanceof Error ? e.message : 'Não foi possível gerar.'); } finally { setGerando(false); }
  }

  async function copiar() {
    try { await navigator.clipboard.writeText(texto); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }
    catch { setCopiado(false); setErro('Não deu para copiar automaticamente. Selecione o texto e copie.'); }
  }

  const emails = fornecedores.map(f => f.contato?.email).filter(Boolean) as string[];

  return (
    <dialog className={`janela ${s.dialog}`} aria-labelledby="bf-rfq-t" tabIndex={-1} ref={dialog}
      onMouseDown={e => { if (e.target === e.currentTarget) sair(); }}
      onClose={() => { if (!dialog.current?.open) setTimeout(onFechar, menosMovimento() ? 0 : 240); }}>
      <div className={s.dialogBody}>
        <div className={s.dialogHead}>
          <h2 className={s.h2} id="bf-rfq-t">RFQ para {fornecedores.length} {fornecedores.length === 1 ? 'fornecedor' : 'fornecedores'}</h2>
          <button type="button" className={`canto ${s.close}`} style={{ '--ate-cima': '20px', '--ate-direita': '20px' } as CSSProperties} onClick={sair} aria-label="Fechar"><X size={18} aria-hidden="true" /></button>
        </div>
        {!res && (
          <form onSubmit={gerar} className={`${s.rfqForm} ${voltou ? 'vai-atras' : ''}`}>
            <div className={s.row2}>
              <div><label className={s.label} htmlFor="bf-q">Quantidade</label>
                <input id="bf-q" className={s.input} placeholder="Ex.: 20.000 unidades" value={d.quantidade} onChange={e => setD({ ...d, quantidade: e.target.value })} /></div>
              <div><label className={s.label} htmlFor="bf-p">Prazo de entrega</label>
                <input id="bf-p" className={s.input} placeholder="Ex.: até 15/01/2027" value={d.prazoEntrega} onChange={e => setD({ ...d, prazoEntrega: e.target.value })} /></div>
            </div>
            <div className={s.row2}>
              <div><label className={s.label} htmlFor="bf-l">Local de entrega</label>
                <input id="bf-l" className={s.input} value={d.localEntrega} onChange={e => setD({ ...d, localEntrega: e.target.value })} /></div>
              <div><label className={s.label} htmlFor="bf-e">Sua empresa</label>
                <input id="bf-e" className={s.input} placeholder="Nome que assina a RFQ" value={d.empresaCompradora} onChange={e => setD({ ...d, empresaCompradora: e.target.value })} /></div>
            </div>
            <label className={s.label} htmlFor="bf-c">Especificações e condições <span className={s.opt}>(opcional)</span></label>
            <textarea id="bf-c" className={s.textarea} rows={3} placeholder="Ex.: norma DIN 933, classe 8.8; pagamento 28 dias" value={d.condicoes} onChange={e => setD({ ...d, condicoes: e.target.value })} />
            <BotaoStatus className={s.primary} estado={gerando ? 'enviando' : 'parado'} textos={{ parado: 'Escrever RFQ', enviando: 'A MIA está escrevendo', feito: 'Escrever RFQ' }} />
          </form>
        )}
        {res && (
          <div className={`${s.rfqOut} vai-adiante`}>
            {res.demo && <p className={s.notice}>Demonstração: no site, a MIA escreve o texto sob medida para o item.</p>}
            <p className={s.label}>Assunto</p>
            <p className={s.rfqSubject}>{res.assunto}</p>
            <div className={`${s.rfqBody} revela`}><pre className="esmaece-y">{res.corpo}</pre></div>
            {emails.length > 0 && <p className={s.muted}>Para (cópia oculta): {emails.join(', ')}</p>}
            <div className={s.actionBtns}>
              <button className={s.secondary} type="button" onClick={() => { setVoltou(true); setRes(null); }}>Ajustar dados</button>
              <BotaoCopiar className={s.primary} copiado={copiado} textos={{ copiar: 'Copiar texto', copiado: 'Copiado' }} onClick={copiar} />
            </div>
          </div>
        )}
        {erro && <p className={s.error} role="alert">{erro}</p>}
      </div>
    </dialog>
  );
}

function Rodape({ r, linkNexo }: { r: BuscaResultado; linkNexo: string }) {
  const ref = r.referenciaBase ? r.referenciaBase.split('-').reverse().join('/') : '';
  return (
    <footer className={s.foot}>
      <div>
        <h3 className={s.footTitle}>Quer isso dentro do seu processo de compras?</h3>
        <p className={s.muted}>No Nexo, a MIA busca, homologa e cota fornecedores para toda a sua carteira de itens, com aprovação e histórico.</p>
      </div>
      <a className={`aperta ${s.secondary}`} href={linkNexo}>Conhecer o Nexo</a>
      <p className={s.small}>
        {r.demo ? 'Demonstração com empresas e CNPJs fictícios. ' : ''}
        Fonte: base aberta do CNPJ, Receita Federal{ref ? ` (referência ${ref})` : ''}; sanções no Portal da Transparência (CGU) e Cadastro de Empregadores (MTE).
        Valores tributários são estimativas para 2027 e não substituem a análise do seu contador.
      </p>
    </footer>
  );
}
