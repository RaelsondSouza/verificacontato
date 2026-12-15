import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, RefreshCw, Sparkles, XCircle } from 'lucide-react';
import { ErrorSummary, PageTitle, Spinner } from '../../components/ui';
import { api, ApiError, dateTimeLabel } from '../../lib/api';
import type { Me } from './AdminApp';

interface SourceStatus {
  instituicao: string;
  fonte: string;
  status: 'ok' | 'bloqueado' | 'erro' | 'ilegivel';
  httpStatus: number | null;
  encontrados: number;
  novos: number;
  sumiram: number;
  iaUtilizada: boolean;
  mensagem: string | null;
  tipo: 'agendada' | 'manual';
  verificadaEm: string;
}

interface Suggestion {
  id: number;
  instituicao: string;
  tipo: 'novo' | 'sumiu';
  telefone: string;
  digitos: string;
  tipoContato: string;
  descricao: string;
  fonte: string;
  iaUtilizada: boolean;
  status: 'pendente' | 'aprovada' | 'rejeitada';
  observacao: string | null;
  criadaEm: string;
  revisadaEm: string | null;
}

const STATUS_LABEL: Record<SourceStatus['status'], { text: string; cls: string }> = {
  ok: { text: 'Lida', cls: 'bg-ok-50 text-ok-300 border-ok-500' },
  bloqueado: { text: 'Bloqueada pelo site', cls: 'bg-warn-50 text-warn-200 border-warn-500' },
  ilegivel: { text: 'Sem telefones', cls: 'bg-warn-50 text-warn-200 border-warn-500' },
  erro: { text: 'Erro', cls: 'bg-risk-50 text-risk-300 border-risk-400' },
};

const smallInput = 'block w-full min-h-11 rounded-lg border-2 border-line-strong bg-surface px-3 py-2 text-base';
const smallBtn = 'inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 font-bold disabled:opacity-60';

const hostOf = (u: string) => {
  try {
    const x = new URL(u);
    return x.hostname + (x.pathname.length > 1 ? x.pathname : '');
  } catch {
    return u;
  }
};

export function SourceMonitorSection({ me }: { me: Me }) {
  const isAdmin = me.papel === 'admin';
  const [sources, setSources] = useState<{ ultimaExecucaoAgendada: string | null; fontes: SourceStatus[] } | null>(null);
  const [filter, setFilter] = useState<'pendente' | 'aprovada' | 'rejeitada'>('pendente');
  const [items, setItems] = useState<Suggestion[] | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [running, setRunning] = useState(false);

  const load = useCallback(() => {
    api<typeof sources>('/admin/source-checks').then(setSources).catch((e: ApiError) => setMsg({ error: e.message }));
    setItems(null);
    api<Suggestion[]>(`/admin/phone-suggestions?status=${filter}`).then(setItems).catch((e: ApiError) => setMsg({ error: e.message }));
  }, [filter]);
  useEffect(load, [load]);

  async function runNow() {
    setMsg({});
    setRunning(true);
    try {
      const r = await api<{ fontes: SourceStatus[]; sugestoesCriadas: number }>('/admin/source-checks/run', { method: 'POST', body: {} });
      const lidas = r.fontes.filter((f) => f.status === 'ok').length;
      setMsg({ ok: `Verificação concluída: ${lidas} de ${r.fontes.length} páginas lidas, ${r.sugestoesCriadas} sugestão(ões) nova(s).` });
      load();
    } catch (e) {
      setMsg({ error: (e as ApiError).message });
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <PageTitle title="Verificação diária das fontes" className="text-xl sm:text-2xl">
          Verificação diária das fontes
        </PageTitle>
        <p className="max-w-3xl text-fg-muted">
          Todos os dias, por volta das 6h (horário de Brasília), um robô relê as páginas oficiais cadastradas como fonte e compara os
          telefones publicados com a nossa base. Ele respeita as regras de acesso de cada site e não contorna bloqueios.{' '}
          <strong className="text-fg">Nada é publicado sem a sua aprovação</strong>: números novos e números que sumiram da página
          aparecem abaixo como sugestões.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-base">
            Última verificação agendada:{' '}
            <strong>{sources?.ultimaExecucaoAgendada ? dateTimeLabel(sources.ultimaExecucaoAgendada) : 'ainda não rodou'}</strong>
          </p>
          {isAdmin && (
            <button type="button" className={`${smallBtn} border-2 border-brand-500 bg-surface text-brand-300 hover:bg-brand-50`} onClick={runNow} disabled={running}>
              <RefreshCw aria-hidden="true" className={`h-5 w-5 ${running ? 'animate-spin' : ''}`} />
              {running ? 'Verificando as páginas…' : 'Verificar agora'}
            </button>
          )}
        </div>
        {msg.ok && (
          <p role="status" className="rounded-lg border-2 border-ok-500 bg-ok-50 p-3 font-bold text-ok-300">
            {msg.ok}
          </p>
        )}
        <ErrorSummary message={msg.error ?? null} />
      </div>

      <section aria-labelledby="sugestoes-t" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="sugestoes-t" className="text-lg font-bold">
            Sugestões
          </h2>
          <label className="flex items-center gap-2">
            <span className="font-bold">Mostrar:</span>
            <select className={`${smallInput} w-auto`} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option value="pendente">Pendentes</option>
              <option value="aprovada">Aprovadas</option>
              <option value="rejeitada">Rejeitadas</option>
            </select>
          </label>
        </div>
        {!items ? (
          <Spinner label="Carregando sugestões…" />
        ) : items.length === 0 ? (
          <p className="card p-4 text-fg-muted">
            {filter === 'pendente' ? 'Nenhuma sugestão pendente. A base está de acordo com as páginas que conseguimos ler.' : 'Nenhuma sugestão aqui.'}
          </p>
        ) : (
          <ul className="grid gap-4 xl:grid-cols-2">
            {items.map((s) => (
              <SuggestionCard key={s.id} s={s} canReview={isAdmin && s.status === 'pendente'} onDone={(ok) => { setMsg({ ok }); load(); }} onError={(error) => setMsg({ error })} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="fontes-t" className="space-y-3">
        <h2 id="fontes-t" className="text-lg font-bold">
          Situação de cada página oficial
        </h2>
        {!sources ? (
          <Spinner label="Carregando…" />
        ) : sources.fontes.length === 0 ? (
          <p className="card p-4 text-fg-muted">Nenhuma verificação feita ainda.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[720px] text-left text-base">
              <thead className="bg-surface-2">
                <tr>
                  <th className="p-3">Instituição e página</th>
                  <th className="p-3">Situação</th>
                  <th className="p-3 text-right">Telefones na página</th>
                  <th className="p-3 text-right">Novos</th>
                  <th className="p-3 text-right">Sumiram</th>
                  <th className="p-3">Verificada em</th>
                </tr>
              </thead>
              <tbody>
                {sources.fontes.map((f) => (
                  <tr key={f.fonte + f.instituicao} className="border-t border-line align-top">
                    <td className="p-3">
                      <strong>{f.instituicao}</strong>
                      <br />
                      <a href={f.fonte} target="_blank" rel="noopener noreferrer" className="link break-all text-sm">
                        {hostOf(f.fonte)}
                        <span className="sr-only"> (abre em nova aba)</span>
                      </a>
                      {f.mensagem && <p className="mt-1 text-sm text-fg-muted">{f.mensagem}</p>}
                    </td>
                    <td className="p-3">
                      <span className={`inline-block rounded-full border px-3 py-0.5 text-sm font-bold ${STATUS_LABEL[f.status].cls}`}>
                        {STATUS_LABEL[f.status].text}
                      </span>
                    </td>
                    <td className="p-3 text-right">{f.status === 'ok' ? f.encontrados : '—'}</td>
                    <td className="p-3 text-right">{f.status === 'ok' ? f.novos : '—'}</td>
                    <td className="p-3 text-right">{f.status === 'ok' ? f.sumiram : '—'}</td>
                    <td className="p-3 whitespace-nowrap">
                      {dateTimeLabel(f.verificadaEm)}
                      <br />
                      <span className="text-sm text-fg-muted">{f.tipo === 'manual' ? 'manual' : 'automática'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-sm text-fg-muted">
          Páginas bloqueadas pelo site precisam ser conferidas manualmente. Use "Instituições e telefones" → "extrair números" colando o
          texto da página.
        </p>
      </section>
    </div>
  );
}

function SuggestionCard({
  s,
  canReview,
  onDone,
  onError,
}: {
  s: Suggestion;
  canReview: boolean;
  onDone: (ok: string) => void;
  onError: (msg: string) => void;
}) {
  const [tipoContato, setTipoContato] = useState(s.tipoContato);
  const [descricao, setDescricao] = useState(s.descricao);
  const [justificativa, setJustificativa] = useState('');
  const [busy, setBusy] = useState(false);
  const isNew = s.tipo === 'novo';

  async function act(path: 'approve' | 'reject', body: object, ok: string) {
    setBusy(true);
    try {
      await api(`/admin/phone-suggestions/${s.id}/${path}`, { method: 'POST', body });
      onDone(ok);
    } catch (e) {
      onError((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="card space-y-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xl font-bold tracking-wide">{s.telefone}</p>
          <p className="text-fg-muted">{s.instituicao}</p>
        </div>
        <span
          className={`rounded-full border px-3 py-0.5 text-sm font-bold ${
            isNew ? 'border-brand-500 bg-brand-50 text-brand-300' : 'border-warn-500 bg-warn-50 text-warn-200'
          }`}
        >
          {isNew ? 'Novo na página oficial' : 'Não aparece mais na página'}
        </span>
      </div>
      <p className="text-base">
        <a href={s.fonte} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
          Abrir a página oficial para conferir
          <ExternalLink aria-hidden="true" className="h-4 w-4" />
          <span className="sr-only">(abre em nova aba)</span>
        </a>
        <span className="block break-all text-sm text-fg-muted">{hostOf(s.fonte)}</span>
      </p>

      {s.status !== 'pendente' ? (
        <p className="text-base">
          <strong>{s.status === 'aprovada' ? 'Aprovada' : 'Rejeitada'}</strong>
          {s.revisadaEm && ` em ${dateTimeLabel(s.revisadaEm)}`}
          {s.observacao && ` — ${s.observacao}`}
          {isNew && s.tipoContato && <span className="block text-fg-muted">Tipo de contato: {s.tipoContato}</span>}
        </p>
      ) : !canReview ? (
        <p className="text-fg-muted">Apenas administradores podem aprovar ou rejeitar.</p>
      ) : (
        <div className="space-y-3">
          {isNew ? (
            <>
              {s.iaUtilizada && (
                <p className="flex items-center gap-2 text-sm text-fg-muted">
                  <Sparkles aria-hidden="true" className="h-4 w-4" />
                  Tipo e observação sugeridos pela IA a partir do texto da página. Confira antes de aprovar.
                </p>
              )}
              <label className="block">
                <span className="mb-1 block font-bold">Tipo de contato</span>
                <input className={smallInput} value={tipoContato} onChange={(e) => setTipoContato(e.target.value)} placeholder="Ex.: SAC, Ouvidoria, Capitais" maxLength={120} />
              </label>
              <label className="block">
                <span className="mb-1 block font-bold">Observação (opcional)</span>
                <input className={smallInput} value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Ex.: 24 horas, todos os dias" maxLength={300} />
              </label>
              <button
                type="button"
                className={`${smallBtn} bg-brand-500 text-on-accent hover:brightness-110`}
                disabled={busy || !tipoContato.trim()}
                onClick={() => act('approve', { tipoContato: tipoContato.trim(), descricao: descricao.trim() || undefined }, `${s.telefone} agora consta como contato oficial de ${s.instituicao}.`)}
              >
                <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                Aprovar como contato oficial
              </button>
            </>
          ) : (
            <>
              <p className="text-base">
                Este número está na base{s.tipoContato ? ` (${s.tipoContato})` : ''}, mas não foi encontrado na página hoje. Ao confirmar, ele
                deixa de aparecer como oficial nas consultas.
              </p>
              <button
                type="button"
                className={`${smallBtn} bg-brand-500 text-on-accent hover:brightness-110`}
                disabled={busy}
                onClick={() => act('approve', {}, `${s.telefone} foi marcado como desatualizado.`)}
              >
                <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                Confirmar que saiu da página
              </button>
            </>
          )}
          <div className="flex flex-col gap-2 border-t border-line pt-3 sm:flex-row sm:items-end">
            <label className="block flex-1">
              <span className="mb-1 block font-bold">Motivo para rejeitar</span>
              <input
                className={smallInput}
                value={justificativa}
                onChange={(e) => setJustificativa(e.target.value)}
                placeholder={isNew ? 'Ex.: não é telefone de atendimento' : 'Ex.: o número continua na página'}
                maxLength={500}
              />
            </label>
            <button
              type="button"
              className={`${smallBtn} border-2 border-risk-400 bg-surface text-risk-300 hover:bg-risk-50`}
              disabled={busy || justificativa.trim().length < 3}
              onClick={() => act('reject', { justificativa: justificativa.trim() }, 'Sugestão rejeitada.')}
            >
              <XCircle aria-hidden="true" className="h-5 w-5" />
              Rejeitar
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
