import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BadgeCheck, ChevronRight, ExternalLink, HelpCircle, ShieldAlert, Users } from 'lucide-react';
import { Notice } from './ui';
import { SPOOFING_NOTICE } from '../../../shared/constants';
import { dateLabel, monthLabel, type LookupResult } from '../lib/api';

/**
 * Resultado da consulta, em versão enxuta: primeiro só o essencial de cada estado,
 * depois "Ver detalhes" (fonte, datas, categorias…) e links de "Como proceder?" para outras páginas.
 *
 *  D — alerta analisado por moderador (vermelho)
 *  C — relatos da comunidade (amarelo/vermelho, nunca como fato comprovado)
 *  A — encontrado em fonte oficial (verde)
 *  B — não confirmado (amarelo)
 * Mais de um estado pode aparecer ao mesmo tempo (ex.: número oficial imitado por golpistas).
 * O aviso de falsificação (spoofing) aparece sempre.
 */
export const LookupResultView = forwardRef<HTMLHeadingElement, { result: LookupResult }>(function LookupResultView(
  { result },
  ref,
) {
  const { oficial, relatos, alertas, instituicaoSelecionada: inst } = result;
  const found = oficial.length > 0;
  const hasReports = relatos.total > 0;
  const hasAlerts = alertas.length > 0;
  const suspicious = hasReports || hasAlerts || !found || (inst && !inst.numeroPertenceAInstituicao);
  const instituicoes = [...new Set(oficial.map((o) => o.instituicao))].join(', ');

  return (
    <section aria-labelledby="resultado-titulo" className="space-y-5">
      <h2 id="resultado-titulo" ref={ref} tabIndex={-1} className="scroll-mt-28 text-2xl font-bold text-fg outline-none">
        Resultado para <span className="whitespace-nowrap">{result.telefone.formatado}</span>
      </h2>

      {/* RESULTADO D — alerta analisado */}
      {hasAlerts && (
        <Notice tone="risk" icon={ShieldAlert} title="Alerta analisado pela nossa equipe">
          <p>
            {alertas[0].natureza}. Analisado em {dateLabel(alertas[0].dataAnalise)}.
          </p>
        </Notice>
      )}

      {/* RESULTADO C — relatos da comunidade (não são prova) */}
      {hasReports && (
        <Notice tone={hasAlerts ? 'risk' : 'warn'} icon={Users} title="Existem relatos de possíveis atividades suspeitas associados a este número.">
          <p>
            {relatos.total} {relatos.total === 1 ? 'relato enviado' : 'relatos enviados'} pela comunidade
            {relatos.analisados === 0 ? ', ainda sem análise' : ''}. Relatos não são prova de fraude.
          </p>
        </Notice>
      )}

      {/* RESULTADO A — consta em fonte oficial */}
      {found && (
        <Notice tone="ok" icon={BadgeCheck} title="Este número consta entre os contatos oficiais publicados pela instituição na fonte consultada.">
          <p>
            {instituicoes} — {oficial[0].tipoContato}.
          </p>
        </Notice>
      )}

      {/* RESULTADO B — não confirmado */}
      {!found && (
        <Notice tone="warn" icon={HelpCircle} title="Não encontramos esse número nas fontes oficiais consultadas.">
          <p>
            Isso não significa necessariamente que seja um golpe. Procure o contato diretamente no site oficial da instituição.
          </p>
        </Notice>
      )}

      {/* Instituição escolhida pela pessoa: só a conclusão aqui; a lista de telefones fica nos detalhes */}
      {inst && !inst.numeroPertenceAInstituicao && (
        <Notice tone="warn" icon={AlertTriangle} title={`Este número não está na lista oficial de ${inst.nome} que temos cadastrada.`} />
      )}

      {found && hasReports && (
        <Notice tone="risk" title="Atenção: golpistas podem imitar números oficiais.">
          <p>Se pediram senha, código, Pix ou para instalar aplicativo, é golpe. Desligue.</p>
        </Notice>
      )}

      {/* Aviso permanente de falsificação, em formato discreto */}
      <p className="flex gap-2 text-sm text-fg-muted">
        <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong className="text-fg">Números podem ser falsificados.</strong> {SPOOFING_NOTICE}
        </span>
      </p>

      <details className="group rounded-xl border border-line bg-surface-2/50">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-2 font-semibold text-fg [&::-webkit-details-marker]:hidden">
          <ChevronRight aria-hidden="true" className="h-5 w-5 transition-transform group-open:rotate-90" />
          Ver detalhes da consulta
        </summary>
        <div className="space-y-5 border-t border-line px-4 py-4 text-base">
          {alertas.map((a, i) => (
            <div key={`a${i}`}>
              <h3 className="mb-2 font-bold text-risk-300">Alerta analisado</h3>
              <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
                <dt className="font-bold">Natureza do alerta:</dt>
                <dd>{a.natureza}</dd>
                <dt className="font-bold">Justificativa:</dt>
                <dd>{a.justificativa}</dd>
                <dt className="font-bold">Origem das informações:</dt>
                <dd>{a.origem}</dd>
                <dt className="font-bold">Data da análise:</dt>
                <dd>{dateLabel(a.dataAnalise)}</dd>
                <dt className="font-bold">Situação atual:</dt>
                <dd>{a.situacao === 'ativo' ? 'Alerta ativo' : 'Encerrado'}</dd>
              </dl>
            </div>
          ))}

          {hasReports && (
            <div className="space-y-2">
              <h3 className="font-bold">Relatos da comunidade</h3>
              {relatos.primeiroMes && (
                <p>
                  Enviados entre {monthLabel(relatos.primeiroMes)} e {monthLabel(relatos.ultimoMes)}.
                </p>
              )}
              {relatos.categorias.length > 0 && (
                <p>
                  <span className="font-bold">O que foi relatado: </span>
                  {relatos.categorias.map((c) => `${c.rotulo} (${c.quantidade})`).join(', ')}
                </p>
              )}
              {relatos.canais.length > 0 && (
                <p>
                  <span className="font-bold">Por onde: </span>
                  {relatos.canais.map((c) => `${c.rotulo} (${c.quantidade})`).join(', ')}
                </p>
              )}
              <p>
                <span className="font-bold">Situação da análise: </span>
                {relatos.analisados > 0
                  ? `${relatos.analisados} ${relatos.analisados === 1 ? 'relato já foi analisado' : 'relatos já foram analisados'} por moderador; ${relatos.aguardandoAnalise} aguardando análise.`
                  : 'Nenhum relato foi analisado ainda. São informações enviadas pela comunidade, sem confirmação.'}
              </p>
              <p className="text-fg-muted">Relatos são enviados por usuários e não são prova de fraude. Use-os como sinal de alerta.</p>
            </div>
          )}

          {oficial.map((o, i) => (
            <div key={`o${i}`}>
              <h3 className="mb-2 font-bold text-ok-300">Contato oficial</h3>
              <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
                <dt className="font-bold">Número consultado:</dt>
                <dd>{result.telefone.formatado}</dd>
                <dt className="font-bold">Instituição:</dt>
                <dd>{o.instituicao}</dd>
                <dt className="font-bold">Tipo de contato:</dt>
                <dd>{o.tipoContato}</dd>
                {o.descricao && (
                  <>
                    <dt className="font-bold">Observação:</dt>
                    <dd>{o.descricao}</dd>
                  </>
                )}
                <dt className="font-bold">Fonte oficial:</dt>
                <dd className="min-w-0 break-words">
                  <a href={o.fonte} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
                    {new URL(o.fonte).hostname}
                    <ExternalLink aria-hidden="true" className="h-5 w-5" />
                    <span className="sr-only">(abre em nova aba)</span>
                  </a>
                </dd>
                <dt className="font-bold">Data de verificação:</dt>
                <dd>{dateLabel(o.dataConsultaFonte)}</dd>
              </dl>
            </div>
          ))}
          {found && (
            <p className="text-fg-muted">
              Limites desta consulta: verificamos apenas se o número aparece na fonte oficial listada, na data indicada. Isso não
              confirma quem está ligando agora.
            </p>
          )}

          {inst && (
            <div className="space-y-2">
              <h3 className="font-bold">{inst.nome}</h3>
              {inst.numeroPertenceAInstituicao ? (
                <p>O número aparece na lista oficial desta instituição.</p>
              ) : inst.telefonesOficiais.length > 0 ? (
                <>
                  <p>Telefones oficiais na nossa base (confira também no site oficial):</p>
                  <ul className="ml-6 list-disc">
                    {inst.telefonesOficiais.map((t) => (
                      <li key={`${t.formatado}-${t.tipoContato}`}>
                        <strong className="whitespace-nowrap">{t.formatado}</strong> — {t.tipoContato}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>Ainda não temos telefones verificados desta instituição. Procure o número no verso do cartão ou no site oficial.</p>
              )}
              {inst.site && (
                <p>
                  Site oficial:{' '}
                  <a href={inst.site} target="_blank" rel="noopener noreferrer" className="link">
                    {new URL(inst.site).hostname}
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>{' '}
                  — confira se o endereço está escrito exatamente assim.
                </p>
              )}
            </div>
          )}
        </div>
      </details>

      <nav aria-labelledby="como-proceder" className="space-y-2">
        <h3 id="como-proceder" className="text-lg font-bold text-fg">
          Como proceder?
        </h3>
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {suspicious && (
            <ProceedLink to="/protecao#emergencia" text="Recebi uma ligação suspeita: o que fazer agora" />
          )}
          <ProceedLink to="/protecao#falso-funcionario" text="Como confirmar se a ligação é mesmo da instituição" />
          <ProceedLink to={`/denunciar?numero=${result.telefone.digitos}`} text="Denunciar este número" danger />
          <ProceedLink to="/ajuda" text="Tirar dúvidas com a Ajuda VerificaContato" />
        </ul>
      </nav>
    </section>
  );
});

function ProceedLink({ to, text, danger = false }: { to: string; text: string; danger?: boolean }) {
  return (
    <li>
      <Link
        to={to}
        className={`flex min-h-12 items-center justify-between gap-3 px-4 py-2.5 font-semibold no-underline hover:bg-surface-2 ${danger ? 'text-risk-300' : 'text-brand-400'}`}
      >
        {text}
        <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0" />
      </Link>
    </li>
  );
}
