import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ExternalLink, Flag, HelpCircle, ShieldAlert, Users } from 'lucide-react';
import { Notice, SpoofingNotice, EmergencySteps } from './ui';
import { dateLabel, monthLabel, type LookupResult } from '../lib/api';

/**
 * Mostra os estados do resultado:
 *  D — alerta analisado por moderador (vermelho)
 *  C — relatos da comunidade (amarelo/vermelho, nunca como fato comprovado)
 *  A — encontrado em fonte oficial (verde)
 *  B — não confirmado (amarelo)
 * Mais de um estado pode aparecer ao mesmo tempo (ex.: número oficial imitado por golpistas).
 */
export const LookupResultView = forwardRef<HTMLHeadingElement, { result: LookupResult }>(function LookupResultView(
  { result },
  ref,
) {
  const { oficial, relatos, alertas, instituicaoSelecionada: inst } = result;
  const found = oficial.length > 0;
  const hasReports = relatos.total > 0;
  const hasAlerts = alertas.length > 0;

  return (
    <section aria-labelledby="resultado-titulo" className="space-y-6">
      <h2 id="resultado-titulo" ref={ref} tabIndex={-1} className="scroll-mt-28 text-2xl font-bold text-fg outline-none">
        Resultado para <span className="whitespace-nowrap">{result.telefone.formatado}</span>
      </h2>

      {/* RESULTADO D */}
      {hasAlerts && (
        <Notice tone="risk" icon={ShieldAlert} title="Alerta analisado pela nossa equipe">
          <p>Este número tem um alerta registrado após análise de um moderador.</p>
          {alertas.map((a, i) => (
            <dl key={i} className="mt-3 grid gap-x-4 gap-y-1 rounded-xl bg-surface-2/70 p-4 sm:grid-cols-[auto_1fr]">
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
          ))}
        </Notice>
      )}

      {/* RESULTADO C */}
      {hasReports && (
        <Notice tone={hasAlerts ? 'risk' : 'warn'} icon={Users} title="Existem relatos de possíveis atividades suspeitas associados a este número.">
          <p>
            <strong>
              {relatos.total} {relatos.total === 1 ? 'relato enviado' : 'relatos enviados'}
            </strong>{' '}
            por pessoas que usam o VerificaContato
            {relatos.primeiroMes && (
              <>
                , entre <strong>{monthLabel(relatos.primeiroMes)}</strong> e <strong>{monthLabel(relatos.ultimoMes)}</strong>
              </>
            )}
            .
          </p>
          {relatos.categorias.length > 0 && (
            <div>
              <p className="font-bold">O que foi relatado:</p>
              <ul className="ml-6 list-disc">
                {relatos.categorias.map((c) => (
                  <li key={c.categoria}>
                    {c.rotulo} ({c.quantidade})
                  </li>
                ))}
              </ul>
            </div>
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
          <p className="rounded-xl bg-surface-2/70 p-3 text-base">
            Relatos são enviados por usuários e não são prova de fraude. Use-os como sinal de alerta.
          </p>
        </Notice>
      )}

      {/* RESULTADO A */}
      {found && (
        <Notice tone="ok" icon={BadgeCheck} title="Este número consta entre os contatos oficiais publicados pela instituição na fonte consultada.">
          {oficial.map((o, i) => (
            <dl key={i} className="mt-2 grid gap-x-4 gap-y-1 rounded-xl bg-surface-2/70 p-4 sm:grid-cols-[auto_1fr]">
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
          ))}
          <p className="text-base">
            Limites desta consulta: verificamos apenas se o número aparece na fonte oficial listada, na data indicada. Isso não
            confirma quem está ligando agora.
          </p>
        </Notice>
      )}

      {/* RESULTADO B */}
      {!found && (
        <Notice tone="warn" icon={HelpCircle} title="Não encontramos esse número nas fontes oficiais consultadas.">
          <p>
            Isso não significa necessariamente que seja um golpe. Procure o contato diretamente no site oficial da instituição.
          </p>
        </Notice>
      )}

      {inst && (
        <Notice
          tone={inst.numeroPertenceAInstituicao ? 'ok' : 'warn'}
          title={
            inst.numeroPertenceAInstituicao
              ? `O número aparece na lista oficial da instituição escolhida (${inst.nome}).`
              : `Este número NÃO aparece na lista oficial da instituição escolhida (${inst.nome}) que temos cadastrada.`
          }
        >
          {!inst.numeroPertenceAInstituicao && inst.telefonesOficiais.length > 0 && (
            <>
              <p>Telefones oficiais de {inst.nome} na nossa base (confira também no site oficial):</p>
              <ul className="ml-6 list-disc">
                {inst.telefonesOficiais.map((t) => (
                  <li key={`${t.formatado}-${t.tipoContato}`}>
                    <strong className="whitespace-nowrap">{t.formatado}</strong> — {t.tipoContato}
                  </li>
                ))}
              </ul>
            </>
          )}
          {!inst.numeroPertenceAInstituicao && inst.telefonesOficiais.length === 0 && (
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
        </Notice>
      )}

      {found && hasReports && (
        <Notice tone="risk" title="Atenção: número oficial com relatos de golpe">
          <p>
            Golpistas podem <strong>imitar números oficiais</strong> no identificador de chamadas. Se pediram senha, código, Pix ou
            para instalar aplicativo, é golpe. Desligue e ligue você mesmo para a instituição.
          </p>
        </Notice>
      )}

      <SpoofingNotice />

      {(hasReports || hasAlerts || !found) && (
        <div className="card border-risk-400">
          <h3 className="mb-4 text-xl font-bold text-risk-300">Recebeu uma ligação suspeita? Faça assim:</h3>
          <EmergencySteps compact />
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link to={`/denunciar?numero=${result.telefone.digitos}`} className="btn-danger">
          <Flag aria-hidden="true" className="h-6 w-6" />
          Denunciar este número
        </Link>
        <Link to="/ajuda" className="btn-secondary">
          Tirar dúvidas com a Ajuda VerificaContato
        </Link>
      </div>
    </section>
  );
});
