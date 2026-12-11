import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorSummary, Notice, PageTitle, Spinner } from '../components/ui';
import { api, ApiError, monthLabel } from '../lib/api';

interface Item {
  telefone: string;
  quantidade: number;
  categorias: string[];
  primeiroMes: string;
  ultimoMes: string;
  situacao: 'alerta_analisado' | 'analisado' | 'aguardando_analise';
}

const STATUS: Record<Item['situacao'], { label: string; cls: string }> = {
  alerta_analisado: { label: 'Alerta confirmado por moderador', cls: 'bg-risk-700 text-on-danger' },
  analisado: { label: 'Relatos analisados por moderador', cls: 'bg-warn-500 text-on-accent' },
  aguardando_analise: { label: 'Relatos aguardando análise', cls: 'bg-surface-3 text-fg' },
};

export function CommunityPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ itens: Item[]; temMais: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    setError(null);
    api<{ itens: Item[]; temMais: boolean }>(`/community?pagina=${page}`)
      .then(setData)
      .catch((e: ApiError) => setError(e.message));
  }, [page]);

  return (
    <div className="container-page page-grid">
      <div className="page-aside">
      <PageTitle title="Números reportados pela comunidade">Números reportados pela comunidade</PageTitle>
      <Notice tone="info" title="Como ler esta lista">
        <p>
          São relatos enviados por pessoas como você. <strong>Relato não é prova de fraude.</strong> Mostramos apenas números com
          relatos de pessoas diferentes ou já analisados pela moderação. Parte dos números de celular e fixos fica escondida para
          proteger a privacidade.
        </p>
        <p>
          Para ver os detalhes de um número que ligou para você, <Link to="/" className="link">faça uma consulta</Link>.
        </p>
      </Notice>
      <p className="text-base">
        Algum número está aqui por engano?{' '}
        <Link to="/contestar" className="link">
          Peça uma correção
        </Link>
        .
      </p>
      </div>

      <div className="page-main">
      <ErrorSummary message={error} />
      {!data && !error && <Spinner label="Carregando relatos…" />}

      {data && data.itens.length === 0 && (
        <Notice tone="neutral" title="Ainda não há números nesta lista.">
          <p>Quando houver relatos de pessoas diferentes sobre um mesmo número, ele aparecerá aqui.</p>
        </Notice>
      )}

      {data && data.itens.length > 0 && (
        <ul className="space-y-4">
          {data.itens.map((item, i) => (
            <li key={`${item.telefone}-${i}`} className="card space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xl font-bold tracking-wide">
                  <span className="sr-only">Número: </span>
                  {item.telefone}
                </p>
                <span className={`rounded-full px-4 py-1 text-base font-bold ${STATUS[item.situacao].cls}`}>
                  {STATUS[item.situacao].label}
                </span>
              </div>
              <p className="text-base">
                <strong>
                  {item.quantidade} {item.quantidade === 1 ? 'relato' : 'relatos'}
                </strong>{' '}
                — de {monthLabel(item.primeiroMes)} a {monthLabel(item.ultimoMes)}
              </p>
              <p className="text-base text-fg-muted">
                <span className="font-bold text-fg">Tipos relatados: </span>
                {item.categorias.join('; ')}
              </p>
            </li>
          ))}
        </ul>
      )}

      {data && (page > 1 || data.temMais) && (
        <nav aria-label="Páginas" className="flex gap-3">
          <button type="button" className="btn-secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Página anterior
          </button>
          <button type="button" className="btn-secondary" disabled={!data.temMais} onClick={() => setPage(page + 1)}>
            Próxima página
          </button>
        </nav>
      )}
      </div>
    </div>
  );
}
