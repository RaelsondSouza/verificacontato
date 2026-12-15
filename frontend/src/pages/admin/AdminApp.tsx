import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { BarChart3, Building2, FileWarning, History, LogOut, MessageSquareWarning, RefreshCw, ShieldAlert } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { ErrorSummary, PageTitle, Spinner } from '../../components/ui';
import { api, ApiError } from '../../lib/api';
import { AlertsSection, AuditSection, ContestationsSection, OfficialSection, ReportsSection } from './AdminSections';
import { SourceMonitorSection } from './SourceMonitorSection';

export interface Me {
  id: number;
  email: string;
  papel: 'admin' | 'moderator';
}

export interface Meta {
  categorias: Record<string, string>;
  statusModeracao: Record<string, string>;
  statusTelefone: Record<string, string>;
  statusContestacao: Record<string, string>;
  statusAlerta: Record<string, string>;
  categoriasInstituicao: Record<string, string>;
  iaConfigurada: boolean;
}

export default function AdminApp() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [meta, setMeta] = useState<Meta | null>(null);

  useEffect(() => {
    api<Me>('/admin/me')
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  useEffect(() => {
    if (me) api<Meta>('/admin/meta').then(setMeta).catch(() => undefined);
  }, [me]);

  if (me === undefined) return <div className="p-8"><Spinner label="Verificando acesso…" /></div>;
  if (me === null) return <LoginPage onLogin={setMe} />;
  if (!meta) return <div className="p-8"><Spinner label="Carregando painel…" /></div>;

  return (
    <div className="min-h-screen bg-surface-2 text-base">
      <header className="border-b-4 border-brand-500 bg-surface">
        <div className="container-wide flex flex-wrap items-center justify-between gap-3 py-3">
          <Link to="/admin" className="no-underline" aria-label="Painel administrativo">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-base text-fg-muted">
              {me.email} ({me.papel === 'admin' ? 'administrador' : 'moderador'})
            </span>
            <LogoutButton onLogout={() => setMe(null)} />
          </div>
        </div>
        <nav aria-label="Menu do painel" className="border-t border-line bg-brand-50">
          <ul className="container-wide flex flex-wrap gap-1 py-2">
            {[
              { to: '/admin', label: 'Indicadores', icon: BarChart3, end: true },
              { to: '/admin/denuncias', label: 'Denúncias', icon: FileWarning },
              { to: '/admin/alertas', label: 'Alertas', icon: ShieldAlert },
              { to: '/admin/fontes', label: 'Instituições e telefones', icon: Building2 },
              { to: '/admin/verificacao', label: 'Verificação diária', icon: RefreshCw },
              { to: '/admin/contestacoes', label: 'Contestações', icon: MessageSquareWarning },
              { to: '/admin/historico', label: 'Histórico', icon: History },
            ].map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 font-bold no-underline ${
                      isActive ? 'bg-brand-500 text-on-accent' : 'text-fg hover:bg-brand-100'
                    }`
                  }
                >
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="container-wide py-6">
        <Routes>
          <Route index element={<Dashboard meta={meta} />} />
          <Route path="denuncias" element={<ReportsSection meta={meta} />} />
          <Route path="alertas" element={<AlertsSection />} />
          <Route path="fontes" element={<OfficialSection meta={meta} me={me} />} />
          <Route path="verificacao" element={<SourceMonitorSection me={me} />} />
          <Route path="contestacoes" element={<ContestationsSection meta={meta} />} />
          <Route path="historico" element={<AuditSection />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function LogoutButton({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="btn-ghost min-h-11 border-2 border-line-strong no-underline"
      onClick={async () => {
        await api('/admin/logout', { method: 'POST', body: {} }).catch(() => undefined);
        onLogout();
        navigate('/admin');
      }}
    >
      <LogOut aria-hidden="true" className="h-5 w-5" /> Sair
    </button>
  );
}

function LoginPage({ onLogin }: { onLogin: (me: Me) => void }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      onLogin(await api<Me>('/admin/login', { body: { email, senha } }));
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-50 p-4">
      <main className="card w-full max-w-md space-y-6">
        <Logo />
        <PageTitle title="Acesso administrativo" className="text-xl sm:text-2xl">
          Acesso administrativo
        </PageTitle>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="label">E-mail</label>
            <input id="admin-email" type="email" autoComplete="username" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="admin-senha" className="label">Senha</label>
            <input id="admin-senha" type="password" autoComplete="current-password" required className="input" value={senha} onChange={(e) => setSenha(e.target.value)} />
          </div>
          <ErrorSummary message={error} />
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
        <Link to="/" className="link">Voltar ao site</Link>
      </main>
    </div>
  );
}

interface Stats {
  relatosPorStatus: Record<string, number>;
  relatosUltimos7Dias: Array<{ dia: string; qtd: number }>;
  numerosMaisRelatados: Array<{ telefone: string; quantidade: number }>;
  instituicoes: number;
  telefones_oficiais: number;
  alertas_ativos: number;
  contestacoes_abertas: number;
  relatos_total: number;
  usoIaHoje: number;
  sugestoes_pendentes: number;
}

function Dashboard({ meta }: { meta: Meta }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<Stats>('/admin/stats').then(setStats).catch((e: ApiError) => setError(e.message));
  }, []);
  if (error) return <ErrorSummary message={error} />;
  if (!stats) return <Spinner label="Carregando indicadores…" />;
  const tiles = [
    { label: 'Denúncias recebidas (total)', value: stats.relatos_total },
    { label: 'Aguardando moderação', value: (stats.relatosPorStatus.recebida ?? 0) + (stats.relatosPorStatus.em_analise ?? 0) },
    { label: 'Alertas ativos', value: stats.alertas_ativos },
    { label: 'Contestações abertas', value: stats.contestacoes_abertas },
    { label: 'Telefones oficiais verificados', value: stats.telefones_oficiais },
    { label: 'Instituições', value: stats.instituicoes },
    { label: 'Chamadas à IA hoje', value: stats.usoIaHoje },
    { label: 'Sugestões de telefones pendentes', value: stats.sugestoes_pendentes ?? 0, to: '/admin/verificacao' },
  ];
  return (
    <div className="space-y-6">
      <PageTitle title="Indicadores" className="text-xl sm:text-2xl">Indicadores gerais</PageTitle>
      {!meta.iaConfigurada && (
        <p className="rounded-xl border-2 border-warn-500 bg-warn-50 p-3 text-warn-200">
          A Gemini API não está configurada (GEMINI_API_KEY). O assistente usa orientações padrão e a análise por IA fica indisponível.
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label} className="card p-4">
            <p className="text-2xl font-bold text-fg">{t.value}</p>
            {'to' in t && t.to ? (
              <Link to={t.to} className="link">
                {t.label}
              </Link>
            ) : (
              <p className="text-fg-muted">{t.label}</p>
            )}
          </li>
        ))}
      </ul>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-4">
          <h2 className="mb-2 text-lg font-bold">Denúncias por status</h2>
          <ul>
            {Object.entries(meta.statusModeracao).map(([k, label]) => (
              <li key={k} className="flex justify-between border-b border-line py-1">
                <span>{label}</span>
                <strong>{stats.relatosPorStatus[k] ?? 0}</strong>
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-4">
          <h2 className="mb-2 text-lg font-bold">Números mais relatados (visíveis)</h2>
          {stats.numerosMaisRelatados.length === 0 ? (
            <p>Nenhum relato ainda.</p>
          ) : (
            <ul>
              {stats.numerosMaisRelatados.map((n) => (
                <li key={n.telefone} className="flex justify-between border-b border-line py-1">
                  <span>{n.telefone}</span>
                  <strong>{n.quantidade}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-4 lg:col-span-2">
          <h2 className="mb-2 text-lg font-bold">Denúncias nos últimos 7 dias</h2>
          {stats.relatosUltimos7Dias.length === 0 ? (
            <p>Nenhuma denúncia nos últimos 7 dias.</p>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr><th className="py-1">Dia</th><th className="py-1">Denúncias</th></tr>
              </thead>
              <tbody>
                {stats.relatosUltimos7Dias.map((d) => (
                  <tr key={d.dia} className="border-t border-line">
                    <td className="py-1">{d.dia.split('-').reverse().join('/')}</td>
                    <td className="py-1 font-bold">{d.qtd}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}
