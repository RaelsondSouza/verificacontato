import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import { ErrorSummary, PageTitle, Spinner } from '../../components/ui';
import { api, ApiError, dateLabel, dateTimeLabel } from '../../lib/api';
import type { Me, Meta } from './AdminApp';
import { CONTACT_CHANNELS } from '../../../../shared/constants';

/** Nome legível do canal (ex.: "ligacao" → "Ligação"). */
const channelLabel = (c: string) => (CONTACT_CHANNELS as Record<string, string>)[c] ?? c;

const smallInput = 'block w-full min-h-11 rounded-lg border-2 border-line-strong bg-surface px-3 py-2 text-base';
const smallBtn = 'inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 font-bold disabled:opacity-60';
const primary = `${smallBtn} bg-brand-500 text-on-accent hover:brightness-110`;
const secondary = `${smallBtn} border-2 border-brand-500 bg-surface text-brand-300 hover:bg-brand-50`;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-bold">{label}</span>
      {children}
    </label>
  );
}

function Feedback({ ok, error }: { ok?: string | null; error?: string | null }) {
  return (
    <>
      {ok && <p role="status" className="rounded-lg border-2 border-ok-500 bg-ok-50 p-3 font-bold text-ok-300">{ok}</p>}
      <ErrorSummary message={error ?? null} />
    </>
  );
}

// ======================================================================== Denúncias
interface ReportItem {
  id: number;
  telefone: string;
  digitos: string;
  categoria: string;
  descricao: string | null;
  canal: string;
  dataAproximada: string | null;
  status: string;
  oculto: boolean;
  pontuacaoSpam: number;
  criadoEm: string;
  totalNumero: number;
  analiseIa: Record<string, unknown> | null;
}

export function ReportsSection({ meta }: { meta: Meta }) {
  const [filters, setFilters] = useState({ telefone: '', categoria: '', status: 'recebida' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ itens: ReportItem[]; temMais: boolean } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const q = new URLSearchParams({ ...filters, pagina: String(page) });
    api<{ itens: ReportItem[]; temMais: boolean }>(`/admin/reports?${q}`)
      .then(setData)
      .catch((e: ApiError) => setError(e.message));
  }, [filters, page]);

  useEffect(load, [load]);

  if (selected) {
    return <ReportDetail id={selected} meta={meta} onBack={() => { setSelected(null); load(); }} />;
  }

  return (
    <div className="space-y-4">
      <PageTitle title="Denúncias" className="text-xl sm:text-2xl">Denúncias</PageTitle>
      <form
        className="card grid gap-3 p-4 sm:grid-cols-4"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load();
        }}
      >
        <Field label="Número (parte ou completo)">
          <input className={smallInput} value={filters.telefone} onChange={(e) => setFilters({ ...filters, telefone: e.target.value })} />
        </Field>
        <Field label="Categoria">
          <select className={smallInput} value={filters.categoria} onChange={(e) => setFilters({ ...filters, categoria: e.target.value })}>
            <option value="">Todas</option>
            {Object.entries(meta.categorias).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className={smallInput} value={filters.status} onChange={(e) => { setPage(1); setFilters({ ...filters, status: e.target.value }); }}>
            <option value="">Todos</option>
            {Object.entries(meta.statusModeracao).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <div className="flex items-end"><button className={primary} type="submit">Filtrar</button></div>
      </form>
      <ErrorSummary message={error} />
      {!data ? (
        <Spinner label="Carregando…" />
      ) : data.itens.length === 0 ? (
        <p className="card p-4">Nenhuma denúncia com esses filtros.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border-2 border-line bg-surface">
          <table className="w-full min-w-[720px] text-left">
            <caption className="sr-only">Lista de denúncias</caption>
            <thead className="bg-surface-2">
              <tr>
                <th className="p-2">#</th><th className="p-2">Número</th><th className="p-2">Categoria</th><th className="p-2">Canal</th>
                <th className="p-2">Recebida</th><th className="p-2">Status</th><th className="p-2">Sinais</th><th className="p-2"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {data.itens.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="p-2">{r.id}</td>
                  <td className="p-2 whitespace-nowrap">{r.telefone} <span className="text-fg-subtle">({r.totalNumero})</span></td>
                  <td className="p-2">{meta.categorias[r.categoria]}</td>
                  <td className="p-2">{channelLabel(r.canal)}</td>
                  <td className="p-2 whitespace-nowrap">{dateTimeLabel(r.criadoEm)}</td>
                  <td className="p-2">{meta.statusModeracao[r.status]}{r.oculto && ' (oculta)'}</td>
                  <td className="p-2">{r.pontuacaoSpam > 0 ? `Possível spam (${r.pontuacaoSpam})` : '—'}</td>
                  <td className="p-2"><button className={secondary} onClick={() => setSelected(r.id)}>Analisar <span className="sr-only">denúncia {r.id}</span></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && (page > 1 || data.temMais) && (
        <div className="flex gap-2">
          <button className={secondary} disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</button>
          <button className={secondary} disabled={!data.temMais} onClick={() => setPage(page + 1)}>Próxima</button>
        </div>
      )}
    </div>
  );
}

function ReportDetail({ id, meta, onBack }: { id: number; meta: Meta; onBack: () => void }) {
  const [r, setR] = useState<(ReportItem & { historico: any[]; outrosRelatosDoNumero: any[] }) | null>(null);
  const [status, setStatus] = useState('analisada');
  const [just, setJust] = useState('');
  const [hide, setHide] = useState(false);
  const [desc, setDesc] = useState<string>('');
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [aiLoading, setAiLoading] = useState(false);

  const load = useCallback(() => {
    api<any>(`/admin/reports/${id}`).then((d) => {
      setR(d);
      setHide(d.oculto);
      setDesc(d.descricao ?? '');
    }).catch((e: ApiError) => setMsg({ error: e.message }));
  }, [id]);
  useEffect(load, [load]);

  async function moderate(e: FormEvent) {
    e.preventDefault();
    try {
      await api(`/admin/reports/${id}/moderate`, {
        body: { status, justificativa: just, ocultar: hide, ...(desc !== (r?.descricao ?? '') ? { descricaoCorrigida: desc || null } : {}) },
      });
      setMsg({ ok: 'Decisão registrada.' });
      setJust('');
      load();
    } catch (err) {
      setMsg({ error: (err as ApiError).message });
    }
  }

  async function analyze() {
    setAiLoading(true);
    try {
      await api(`/admin/reports/${id}/ai-analysis`, { body: {} });
      load();
    } catch (err) {
      setMsg({ error: (err as ApiError).message });
    } finally {
      setAiLoading(false);
    }
  }

  if (!r) return <Spinner label="Carregando denúncia…" />;
  const ai = r.analiseIa as Record<string, any> | null;
  return (
    <div className="space-y-4">
      <button className={secondary} onClick={onBack}>← Voltar para a lista</button>
      <PageTitle title={`Denúncia ${id}`} className="text-xl sm:text-2xl">Denúncia #{id}</PageTitle>
      <dl className="card grid gap-x-4 gap-y-1 p-4 sm:grid-cols-[auto_1fr]">
        <dt className="font-bold">Número</dt><dd>{r.telefone} — {r.totalNumero} relato(s) no total</dd>
        <dt className="font-bold">Categoria</dt><dd>{meta.categorias[r.categoria]}</dd>
        <dt className="font-bold">Canal</dt><dd>{channelLabel(r.canal)}</dd>
        <dt className="font-bold">Data aproximada</dt><dd>{r.dataAproximada ? dateLabel(r.dataAproximada) : 'não informada'}</dd>
        <dt className="font-bold">Recebida em</dt><dd>{dateTimeLabel(r.criadoEm)}</dd>
        <dt className="font-bold">Status</dt><dd>{meta.statusModeracao[r.status]}{r.oculto && ' (oculta do público)'}</dd>
        <dt className="font-bold">Pontuação de spam</dt><dd>{r.pontuacaoSpam}</dd>
        <dt className="font-bold">Descrição</dt><dd className="whitespace-pre-line">{r.descricao || '—'}</dd>
      </dl>

      <section className="card space-y-3 p-4">
        <h2 className="text-lg font-bold">Análise com IA (sugestão)</h2>
        {ai ? (
          <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
            <dt className="font-bold">Categoria sugerida</dt><dd>{meta.categorias[ai.categoria_sugerida] ?? String(ai.categoria_sugerida)}</dd>
            <dt className="font-bold">Parece spam?</dt><dd>{ai.parece_spam ? 'Sim' : 'Não'}</dd>
            <dt className="font-bold">Contém dados pessoais?</dt><dd>{ai.contem_dados_pessoais ? 'Sim — considere editar a descrição' : 'Não'}</dd>
            <dt className="font-bold">Resumo</dt><dd>{String(ai.resumo ?? '')}</dd>
            <dt className="font-bold">Padrões semelhantes</dt><dd>{String(ai.padroes_semelhantes ?? '')}</dd>
            <dt className="font-bold">Pontos de atenção</dt><dd>{String(ai.pontos_de_atencao ?? '')}</dd>
            <dt className="font-bold">Gerado em</dt><dd>{dateTimeLabel(ai.geradoEm)} — {String(ai.aviso ?? '')}</dd>
          </dl>
        ) : (
          <p>Nenhuma análise de IA ainda.</p>
        )}
        <button className={secondary} onClick={analyze} disabled={aiLoading || !meta.iaConfigurada}>
          <Sparkles aria-hidden="true" className="h-5 w-5" />
          {aiLoading ? 'Analisando…' : ai ? 'Analisar novamente com IA' : 'Analisar com IA'}
        </button>
        {!meta.iaConfigurada && <p className="text-fg-muted">IA não configurada.</p>}
      </section>

      <form onSubmit={moderate} className="card space-y-3 p-4">
        <h2 className="text-lg font-bold">Decisão da moderação</h2>
        <Field label="Novo status">
          <select className={smallInput} value={status} onChange={(e) => setStatus(e.target.value)}>
            {Object.entries(meta.statusModeracao).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Justificativa (obrigatória, fica registrada)">
          <textarea className={smallInput} rows={3} value={just} onChange={(e) => setJust(e.target.value)} required minLength={5} />
        </Field>
        <Field label="Descrição (edite para remover dados pessoais ou conteúdo inadequado)">
          <textarea className={smallInput} rows={3} maxLength={600} value={desc} onChange={(e) => setDesc(e.target.value)} />
        </Field>
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" className="h-5 w-5" checked={hide} onChange={(e) => setHide(e.target.checked)} />
          Ocultar esta denúncia das consultas públicas
        </label>
        <Feedback ok={msg.ok} error={msg.error} />
        <button className={primary} type="submit">Registrar decisão</button>
      </form>

      <section className="card p-4">
        <h2 className="mb-2 text-lg font-bold">Histórico de análises</h2>
        {r.historico.length === 0 ? <p>Sem decisões ainda.</p> : (
          <ul className="space-y-2">
            {r.historico.map((h, i) => (
              <li key={i} className="border-b border-line pb-2">
                <strong>{meta.statusModeracao[h.status] ?? h.status}</strong> — {dateTimeLabel(h.data)} por {h.moderador ?? '—'}<br />
                {h.justificativa}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-4">
        <h2 className="mb-2 text-lg font-bold">Outros relatos deste número</h2>
        {r.outrosRelatosDoNumero.length === 0 ? <p>Nenhum.</p> : (
          <ul className="space-y-1">
            {r.outrosRelatosDoNumero.map((o: any) => (
              <li key={o.id}>#{o.id} — {meta.categorias[o.category]} — {channelLabel(o.contact_channel)} — {meta.statusModeracao[o.moderation_status]} — {dateTimeLabel(o.created_at)}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// ======================================================================== Alertas
export function AlertsSection() {
  const [items, setItems] = useState<any[] | null>(null);
  const [form, setForm] = useState({ telefone: '', natureza: '', justificativa: '', origem: '' });
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const load = useCallback(() => {
    api<any[]>('/admin/alerts').then(setItems).catch((e: ApiError) => setMsg({ error: e.message }));
  }, []);
  useEffect(load, [load]);

  async function create(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/admin/alerts', { body: form });
      setForm({ telefone: '', natureza: '', justificativa: '', origem: '' });
      setMsg({ ok: 'Alerta criado.' });
      load();
    } catch (err) {
      setMsg({ error: (err as ApiError).message });
    }
  }

  async function toggle(a: any) {
    try {
      await api(`/admin/alerts/${a.id}`, { method: 'PUT', body: { status: a.status === 'ativo' ? 'encerrado' : 'ativo' } });
      load();
    } catch (err) {
      setMsg({ error: (err as ApiError).message });
    }
  }

  return (
    <div className="space-y-4">
      <PageTitle title="Alertas analisados" className="text-xl sm:text-2xl">Alertas analisados</PageTitle>
      <p>Alertas aparecem em destaque (vermelho) na consulta pública. Use somente com evidências analisadas.</p>
      <form onSubmit={create} className="card grid gap-3 p-4 sm:grid-cols-2">
        <Field label="Número"><input className={smallInput} value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} required /></Field>
        <Field label="Natureza do alerta"><input className={smallInput} value={form.natureza} onChange={(e) => setForm({ ...form, natureza: e.target.value })} required minLength={5} /></Field>
        <Field label="Justificativa"><textarea className={smallInput} rows={3} value={form.justificativa} onChange={(e) => setForm({ ...form, justificativa: e.target.value })} required minLength={10} /></Field>
        <Field label="Origem das informações"><textarea className={smallInput} rows={3} value={form.origem} onChange={(e) => setForm({ ...form, origem: e.target.value })} required minLength={3} /></Field>
        <div className="sm:col-span-2 space-y-2">
          <Feedback ok={msg.ok} error={msg.error} />
          <button className={primary} type="submit">Criar alerta</button>
        </div>
      </form>
      {!items ? <Spinner label="Carregando…" /> : items.length === 0 ? <p className="card p-4">Nenhum alerta.</p> : (
        <ul className="space-y-3">
          {items.map((a) => (
            <li key={a.id} className="card space-y-1 p-4">
              <p className="text-base font-bold">{a.telefone} — {a.status === 'ativo' ? 'Ativo' : 'Encerrado'}</p>
              <p><strong>Natureza:</strong> {a.natureza}</p>
              <p><strong>Justificativa:</strong> {a.justificativa}</p>
              <p><strong>Origem:</strong> {a.origem}</p>
              <p className="text-fg-muted">Analisado em {dateTimeLabel(a.dataAnalise)} por {a.moderador ?? '—'}</p>
              <button className={secondary} onClick={() => toggle(a)}>{a.status === 'ativo' ? 'Encerrar alerta' : 'Reativar alerta'}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ======================================================================== Instituições e telefones oficiais
export function OfficialSection({ meta, me }: { meta: Meta; me: Me }) {
  const [insts, setInsts] = useState<any[] | null>(null);
  const [phones, setPhones] = useState<any[] | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const isAdmin = me.papel === 'admin';
  const today = new Date().toISOString().slice(0, 10);
  const [instForm, setInstForm] = useState({ nome: '', categoria: 'banco', site: '' });
  const [phoneForm, setPhoneForm] = useState({ instituicaoId: '', telefone: '', tipoContato: '', descricao: '', fonte: '', dataConsultaFonte: today, externa: false });
  const [extract, setExtract] = useState({ instituicaoId: '', fonte: '', textoDaPagina: '' });
  const [candidates, setCandidates] = useState<any | null>(null);
  const [extracting, setExtracting] = useState(false);

  const load = useCallback(() => {
    api<any[]>('/admin/institutions').then(setInsts).catch((e: ApiError) => setMsg({ error: e.message }));
    api<any[]>('/admin/official-phones').then(setPhones).catch((e: ApiError) => setMsg({ error: e.message }));
  }, []);
  useEffect(load, [load]);

  async function run(fn: () => Promise<unknown>, ok: string) {
    setMsg({});
    try {
      await fn();
      setMsg({ ok });
      load();
    } catch (err) {
      setMsg({ error: (err as ApiError).message });
    }
  }

  return (
    <div className="space-y-6">
      <PageTitle title="Instituições e telefones" className="text-xl sm:text-2xl">Instituições e telefones oficiais</PageTitle>
      <p>
        Regra: só cadastre números que você viu na <strong>página oficial</strong> da instituição. Informe a URL e a data da
        consulta. Resultados de buscadores não são fonte suficiente.
      </p>
      {!isAdmin && <p className="rounded-lg bg-warn-50 p-3 text-warn-200">Seu perfil (moderador) pode consultar, mas apenas administradores alteram as fontes oficiais.</p>}
      <Feedback ok={msg.ok} error={msg.error} />

      {isAdmin && (
        <section className="card space-y-3 p-4">
          <h2 className="text-lg font-bold">Cadastrar telefone oficial</h2>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              void run(
                () =>
                  api('/admin/official-phones', {
                    body: {
                      instituicaoId: Number(phoneForm.instituicaoId),
                      telefone: phoneForm.telefone,
                      tipoContato: phoneForm.tipoContato,
                      descricao: phoneForm.descricao || null,
                      fonte: phoneForm.fonte,
                      dataConsultaFonte: phoneForm.dataConsultaFonte,
                      confirmarFonteExterna: phoneForm.externa,
                    },
                  }),
                'Telefone oficial cadastrado.',
              );
            }}
          >
            <Field label="Instituição">
              <select className={smallInput} required value={phoneForm.instituicaoId} onChange={(e) => setPhoneForm({ ...phoneForm, instituicaoId: e.target.value })}>
                <option value="">Escolha</option>
                {insts?.map((i) => <option key={i.id} value={i.id}>{i.nome}</option>)}
              </select>
            </Field>
            <Field label="Número"><input className={smallInput} required value={phoneForm.telefone} onChange={(e) => setPhoneForm({ ...phoneForm, telefone: e.target.value })} /></Field>
            <Field label="Tipo de contato (como na página)"><input className={smallInput} required value={phoneForm.tipoContato} onChange={(e) => setPhoneForm({ ...phoneForm, tipoContato: e.target.value })} placeholder="Ex.: SAC, Ouvidoria, Capitais" /></Field>
            <Field label="Observação (horário etc.)"><input className={smallInput} value={phoneForm.descricao} onChange={(e) => setPhoneForm({ ...phoneForm, descricao: e.target.value })} /></Field>
            <Field label="URL da fonte oficial (https://)"><input className={smallInput} type="url" required value={phoneForm.fonte} onChange={(e) => setPhoneForm({ ...phoneForm, fonte: e.target.value })} /></Field>
            <Field label="Data da consulta à fonte"><input className={smallInput} type="date" required max={today} value={phoneForm.dataConsultaFonte} onChange={(e) => setPhoneForm({ ...phoneForm, dataConsultaFonte: e.target.value })} /></Field>
            <label className="flex items-center gap-2 sm:col-span-2">
              <input type="checkbox" className="h-5 w-5" checked={phoneForm.externa} onChange={(e) => setPhoneForm({ ...phoneForm, externa: e.target.checked })} />
              Fonte externa confirmada (ex.: página gov.br de outro órgão), quando o domínio for diferente do site da instituição
            </label>
            <div className="sm:col-span-2"><button className={primary} type="submit">Cadastrar telefone</button></div>
          </form>
        </section>
      )}

      {isAdmin && (
        <section className="card space-y-3 p-4">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Sparkles aria-hidden="true" className="h-5 w-5" /> Assistente de fontes (IA)</h2>
          <p>
            Abra a página oficial, copie o texto e cole abaixo. A IA organiza os números encontrados; o sistema descarta qualquer
            número que não esteja literalmente no texto. Nada é salvo sem sua confirmação.
            {!meta.iaConfigurada && ' (IA não configurada: será usada apenas a extração automática por padrões.)'}
          </p>
          <form
            className="grid gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              setExtracting(true);
              setMsg({});
              try {
                setCandidates(await api('/admin/official-phones/extract', { body: { ...extract, instituicaoId: Number(extract.instituicaoId) } }));
              } catch (err) {
                setMsg({ error: (err as ApiError).message });
              } finally {
                setExtracting(false);
              }
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Instituição">
                <select className={smallInput} required value={extract.instituicaoId} onChange={(e) => setExtract({ ...extract, instituicaoId: e.target.value })}>
                  <option value="">Escolha</option>
                  {insts?.map((i) => <option key={i.id} value={i.id}>{i.nome}</option>)}
                </select>
              </Field>
              <Field label="URL da página oficial"><input className={smallInput} type="url" required value={extract.fonte} onChange={(e) => setExtract({ ...extract, fonte: e.target.value })} /></Field>
            </div>
            <Field label="Texto copiado da página"><textarea className={smallInput} rows={6} required value={extract.textoDaPagina} onChange={(e) => setExtract({ ...extract, textoDaPagina: e.target.value })} /></Field>
            <div><button className={secondary} type="submit" disabled={extracting}>{extracting ? 'Analisando…' : 'Encontrar números no texto'}</button></div>
          </form>
          {candidates && (
            <div className="space-y-2">
              <p className="font-bold">{candidates.aviso} {candidates.iaUtilizada ? '(com IA)' : '(sem IA)'}</p>
              {candidates.candidatos.length === 0 ? <p>Nenhum número encontrado.</p> : (
                <ul className="space-y-2">
                  {candidates.candidatos.map((c: any) => (
                    <li key={c.digitos} className="flex flex-wrap items-center gap-3 rounded-lg border border-line p-2">
                      <span className="font-bold">{c.telefone}</span>
                      <span>{c.tipoContato || 'tipo não identificado'}</span>
                      {c.descricao && <span className="text-fg-muted">{c.descricao}</span>}
                      {c.jaCadastrado ? (
                        <span className="text-ok-300">já cadastrado</span>
                      ) : (
                        <button
                          className={secondary}
                          onClick={() => {
                            setPhoneForm({ ...phoneForm, instituicaoId: extract.instituicaoId, telefone: c.telefone, tipoContato: c.tipoContato, descricao: c.descricao, fonte: extract.fonte, dataConsultaFonte: today });
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          Revisar e cadastrar
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-lg font-bold">Telefones cadastrados</h2>
        {!phones ? <Spinner label="Carregando…" /> : phones.length === 0 ? <p className="card p-4">Nenhum telefone oficial cadastrado.</p> : (
          <div className="overflow-x-auto rounded-xl border-2 border-line bg-surface">
            <table className="w-full min-w-[820px] text-left">
              <caption className="sr-only">Telefones oficiais</caption>
              <thead className="bg-surface-2">
                <tr><th className="p-2">Instituição</th><th className="p-2">Número</th><th className="p-2">Tipo</th><th className="p-2">Fonte</th><th className="p-2">Consulta</th><th className="p-2">Status</th>{isAdmin && <th className="p-2"><span className="sr-only">Ações</span></th>}</tr>
              </thead>
              <tbody>
                {phones.map((p) => (
                  <tr key={p.id} className="border-t border-line">
                    <td className="p-2">{p.instituicao}</td>
                    <td className="p-2 whitespace-nowrap">{p.telefone}</td>
                    <td className="p-2">{p.tipoContato}</td>
                    <td className="p-2 break-all"><a className="link" href={p.fonte} target="_blank" rel="noopener noreferrer">{p.fonte}</a></td>
                    <td className="p-2 whitespace-nowrap">{dateLabel(p.dataConsultaFonte)}<br /><span className="text-fg-subtle">por {p.validadoPor}</span></td>
                    <td className="p-2">{meta.statusTelefone[p.status]}</td>
                    {isAdmin && (
                      <td className="p-2">
                        <select
                          aria-label={`Alterar status de ${p.telefone}`}
                          className={smallInput}
                          value={p.status}
                          onChange={(e) => void run(() => api(`/admin/official-phones/${p.id}`, { method: 'PUT', body: { status: e.target.value } }), 'Status atualizado.')}
                        >
                          {Object.entries(meta.statusTelefone).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                        <button
                          className={`${secondary} mt-1`}
                          onClick={() => void run(() => api(`/admin/official-phones/${p.id}`, { method: 'PUT', body: { dataConsultaFonte: today, status: 'verificado' } }), 'Fonte reconferida hoje.')}
                        >
                          Reconferido hoje
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">Instituições</h2>
        {isAdmin && (
          <form
            className="card grid gap-3 p-4 sm:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              void run(() => api('/admin/institutions', { body: instForm }), 'Instituição cadastrada.').then(() => setInstForm({ nome: '', categoria: 'banco', site: '' }));
            }}
          >
            <Field label="Nome"><input className={smallInput} required value={instForm.nome} onChange={(e) => setInstForm({ ...instForm, nome: e.target.value })} /></Field>
            <Field label="Categoria">
              <select className={smallInput} value={instForm.categoria} onChange={(e) => setInstForm({ ...instForm, categoria: e.target.value })}>
                {Object.entries(meta.categoriasInstituicao).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Site oficial (https://)"><input className={smallInput} type="url" value={instForm.site} onChange={(e) => setInstForm({ ...instForm, site: e.target.value })} /></Field>
            <div className="flex items-end"><button className={primary} type="submit">Adicionar</button></div>
          </form>
        )}
        {!insts ? <Spinner label="Carregando…" /> : (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {insts.map((i) => (
              <li key={i.id} className="card p-3">
                <p className="font-bold">{i.nome} {!i.ativo && <span className="text-risk-300">(inativa)</span>}</p>
                <p className="text-fg-muted">{meta.categoriasInstituicao[i.categoria]} — {i.telefones} telefone(s) verificado(s)</p>
                {i.site && <p className="break-all text-sm">{i.site}</p>}
                {isAdmin && (
                  <button className={`${secondary} mt-2`} onClick={() => void run(() => api(`/admin/institutions/${i.id}`, { method: 'PUT', body: { ativo: !i.ativo } }), 'Instituição atualizada.')}>
                    {i.ativo ? 'Desativar' : 'Ativar'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// ======================================================================== Contestações
export function ContestationsSection({ meta }: { meta: Meta }) {
  const [items, setItems] = useState<any[] | null>(null);
  const [drafts, setDrafts] = useState<Record<number, { status: string; resolucao: string }>>({});
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const load = useCallback(() => {
    api<any[]>('/admin/contestations').then(setItems).catch((e: ApiError) => setMsg({ error: e.message }));
  }, []);
  useEffect(load, [load]);

  return (
    <div className="space-y-4">
      <PageTitle title="Contestações" className="text-xl sm:text-2xl">Contestações e pedidos de correção</PageTitle>
      <Feedback ok={msg.ok} error={msg.error} />
      {!items ? <Spinner label="Carregando…" /> : items.length === 0 ? <p className="card p-4">Nenhum pedido.</p> : (
        <ul className="space-y-3">
          {items.map((c) => {
            const d = drafts[c.id] ?? { status: 'procedente', resolucao: '' };
            return (
              <li key={c.id} className="card space-y-2 p-4">
                <p className="text-base font-bold">#{c.id} — {c.telefone} — {meta.statusContestacao[c.status]}</p>
                <p className="whitespace-pre-line">{c.mensagem}</p>
                <p className="text-fg-muted">Recebido em {dateTimeLabel(c.criadoEm)}{c.email && ` — resposta para ${c.email}`}</p>
                {c.resolucao && <p><strong>Resolução:</strong> {c.resolucao} ({c.resolvidoPor})</p>}
                <form
                  className="grid gap-2 sm:grid-cols-[200px_1fr_auto]"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api(`/admin/contestations/${c.id}/resolve`, { body: d });
                      setMsg({ ok: `Contestação #${c.id} atualizada.` });
                      load();
                    } catch (err) {
                      setMsg({ error: (err as ApiError).message });
                    }
                  }}
                >
                  <select aria-label="Decisão" className={smallInput} value={d.status} onChange={(e) => setDrafts({ ...drafts, [c.id]: { ...d, status: e.target.value } })}>
                    <option value="em_analise">Em análise</option>
                    <option value="procedente">Procedente (corrigido)</option>
                    <option value="improcedente">Improcedente</option>
                  </select>
                  <input aria-label="Justificativa da decisão" className={smallInput} required minLength={5} placeholder="Justificativa da decisão" value={d.resolucao} onChange={(e) => setDrafts({ ...drafts, [c.id]: { ...d, resolucao: e.target.value } })} />
                  <button className={primary} type="submit">Salvar</button>
                </form>
                <p className="text-sm text-fg-subtle">Se procedente, ajuste as denúncias (ocultar/rejeitar) ou o alerta do número na seção correspondente.</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ======================================================================== Histórico
export function AuditSection() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ itens: any[]; temMais: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<{ itens: any[]; temMais: boolean }>(`/admin/audit-logs?pagina=${page}`).then(setData).catch((e: ApiError) => setError(e.message));
  }, [page]);
  return (
    <div className="space-y-4">
      <PageTitle title="Histórico" className="text-xl sm:text-2xl">Histórico de alterações (auditoria)</PageTitle>
      <ErrorSummary message={error} />
      {!data ? <Spinner label="Carregando…" /> : (
        <div className="overflow-x-auto rounded-xl border-2 border-line bg-surface">
          <table className="w-full min-w-[720px] text-left">
            <caption className="sr-only">Registro de auditoria</caption>
            <thead className="bg-surface-2"><tr><th className="p-2">Data</th><th className="p-2">Usuário</th><th className="p-2">Ação</th><th className="p-2">Entidade</th><th className="p-2">Detalhes</th></tr></thead>
            <tbody>
              {data.itens.map((l) => (
                <tr key={l.id} className="border-t border-line align-top">
                  <td className="p-2 whitespace-nowrap">{dateTimeLabel(l.data)}</td>
                  <td className="p-2">{l.admin ?? 'sistema'}</td>
                  <td className="p-2">{l.acao}</td>
                  <td className="p-2">{l.entidade} {l.entidadeId}</td>
                  <td className="p-2 break-all font-mono text-sm">{l.detalhes ? JSON.stringify(l.detalhes) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && (page > 1 || data.temMais) && (
        <div className="flex gap-2">
          <button className={secondary} disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</button>
          <button className={secondary} disabled={!data.temMais} onClick={() => setPage(page + 1)}>Próxima</button>
        </div>
      )}
    </div>
  );
}
