import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Flag, KeyRound, ShieldCheck, MessageCircle, PhoneOff, RotateCcw, Search, Smartphone, Banknote } from 'lucide-react';
import { focusFirstError, ErrorSummary, PageTitle, PhoneField, SelectField } from '../components/ui';
import { LookupResultView } from '../components/LookupResultView';
import { api, ApiError, type Institution, type LookupResult } from '../lib/api';
import { PHONE_ERROR_MESSAGES, parsePhone } from '../../../shared/phone';

export function HomePage() {
  const [phone, setPhone] = useState('');
  const [confirm, setConfirm] = useState('');
  const [institutionId, setInstitutionId] = useState('');
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [errors, setErrors] = useState<{ phone?: string; confirm?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LookupResult | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const focusPhoneNext = useRef(false);

  useEffect(() => {
    api<Institution[]>('/institutions')
      .then(setInstitutions)
      .catch(() => setInstitutions([]));
  }, []);

  useEffect(() => {
    if (result) resultRef.current?.focus();
    else if (focusPhoneNext.current) {
      focusPhoneNext.current = false;
      document.querySelector<HTMLInputElement>('input[name="telefone"]')?.focus();
    }
  }, [result]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    const a = parsePhone(phone);
    if (!a.ok) next.phone = PHONE_ERROR_MESSAGES[a.error];
    const b = parsePhone(confirm);
    if (!confirm) next.confirm = 'Digite o número novamente para confirmar.';
    else if (a.ok && (!b.ok || b.phone.digits !== a.phone.digits))
      next.confirm = 'Os dois números estão diferentes. Confira e digite o mesmo número nos dois campos.';
    setErrors(next);
    if (next.phone || next.confirm) {
      setResult(null);
      focusFirstError();
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const r = await api<LookupResult>('/lookup', {
        body: { telefone: phone, confirmacao: confirm, instituicaoId: institutionId ? Number(institutionId) : null },
      });
      setResult(r);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.field === 'telefone') setErrors({ phone: apiErr.message });
      else if (apiErr.field === 'confirmacao') setErrors({ confirm: apiErr.message });
      else setErrors({ form: apiErr.message });
    } finally {
      setLoading(false);
    }
  }

  /** "Nova busca": volta ao formulário vazio e coloca o cursor no primeiro campo. */
  function newSearch() {
    focusPhoneNext.current = true;
    clear();
  }

  function clear() {
    setPhone('');
    setConfirm('');
    setInstitutionId('');
    setResult(null);
    setErrors({});
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 px-4 sm:px-6 xl:px-8">
      {/*
        Computador (lg+): texto de apresentação e atalhos à esquerda, formulário à direita.
        Celular/tablet: uma coluna, na ordem apresentação → formulário → atalhos.
      */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-8 xl:gap-x-20">
        <section className="space-y-5 pt-2 lg:col-start-1 lg:row-start-1 lg:pt-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-300">
            <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            Gratuito · sem cadastro · não guardamos sua consulta
          </p>
          <PageTitle title="Consultar número" className="text-3xl tracking-tight sm:text-4xl xl:text-5xl xl:leading-tight">
            Antes de confiar, <span className="text-brand-400">verifique.</span>
          </PageTitle>
          <p className="text-lg text-fg-muted">
            Sua segurança começa com um número. Recebeu uma ligação ou mensagem de alguém dizendo ser do banco, de uma
            empresa ou do governo? Digite o número <span className="lg:hidden">abaixo</span>
            <span className="hidden lg:inline">ao lado</span> e veja se ele está nas listas oficiais e se outras pessoas
            relataram golpes.
          </p>
        </section>

        {/* Bloco de consulta: formulário → "Verificando…" → resultado + "Nova busca", tudo no mesmo cartão. */}
        <div className="card shadow-[0_0_60px_-20px_rgb(33_183_154/0.35)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          {result ? (
            <div className="space-y-6">
              <LookupResultView ref={resultRef} result={result} />
              <button type="button" className="btn-primary w-full text-lg sm:w-auto" onClick={newSearch}>
                <RotateCcw aria-hidden="true" className="h-6 w-6" />
                Nova busca
              </button>
            </div>
          ) : loading ? (
            <div role="status" className="flex min-h-[22rem] flex-col items-center justify-center gap-5 text-center">
              <span aria-hidden="true" className="h-14 w-14 animate-spin rounded-full border-[6px] border-brand-200 border-t-brand-400" />
              <p className="text-xl font-semibold text-fg">Verificando…</p>
              <p className="text-base text-fg-muted">Consultando as fontes oficiais e os relatos da comunidade.</p>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              noValidate
              className="space-y-6"
              aria-labelledby="form-consulta"
            >
              <h2 id="form-consulta" className="text-xl font-bold text-fg">
                Consultar um número
              </h2>
              <PhoneField
                name="telefone"
                label="Digite o número de telefone que entrou em contato com você."
                hint="Com DDD. Exemplos: (11) 98765-4321, 0800 123 4567 ou 4004-0001."
                value={phone}
                onChange={setPhone}
                error={errors.phone}
              />
              <PhoneField
                name="confirmacao"
                label="Digite novamente o mesmo número para confirmar."
                hint="Isso evita erros de digitação."
                value={confirm}
                onChange={setConfirm}
                error={errors.confirm}
              />
              <SelectField
                label="De qual instituição a pessoa disse ser? (opcional)"
                hint="Se não souber, pode deixar em branco."
                value={institutionId}
                onChange={setInstitutionId}
                placeholder="Não sei / Não quero informar"
                options={institutions.map((i) => ({ value: String(i.id), label: i.nome }))}
              />
              <ErrorSummary message={errors.form ?? null} />
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <button type="submit" className="btn-primary w-full whitespace-nowrap text-lg sm:w-auto" disabled={loading}>
                  <Search aria-hidden="true" className="h-7 w-7" />
                  {loading ? 'Consultando…' : 'Verificar número'}
                </button>
                {(phone || confirm) && (
                  <button type="button" className="btn-ghost" onClick={clear}>
                    Limpar os campos
                  </button>
                )}
              </div>
              <p className="text-base text-fg-muted">
                Não guardamos os números que você consulta. Nunca pedimos CPF, senha ou dados bancários.
              </p>
            </form>
          )}
        </div>

        <section aria-labelledby="acoes" className="grid gap-4 sm:grid-cols-2 lg:col-start-1 lg:row-start-2 lg:grid-cols-1 lg:self-start">
          <h2 id="acoes" className="sr-only">
            Outras ações
          </h2>
          <Link to="/denunciar" className="card flex items-start gap-4 no-underline hover:border-risk-400">
            <Flag aria-hidden="true" className="h-10 w-10 shrink-0 text-risk-400" />
            <span>
              <span className="block text-xl font-bold text-risk-300">Denunciar número suspeito</span>
              <span className="text-base text-fg-muted">Avise outras pessoas sobre um número que tentou aplicar um golpe.</span>
            </span>
          </Link>
          <Link to="/ajuda" className="card flex items-start gap-4 no-underline hover:border-brand-500">
            <MessageCircle aria-hidden="true" className="h-10 w-10 shrink-0 text-brand-400" />
            <span>
              <span className="block text-xl font-bold text-fg">Ajuda VerificaContato</span>
              <span className="text-base text-fg-muted">Tire dúvidas sobre ligações e mensagens suspeitas, com linguagem simples.</span>
            </span>
          </Link>
        </section>
      </div>

      <section aria-labelledby="dicas" className="space-y-4">
        <h2 id="dicas" className="text-2xl font-bold text-fg">
          3 regras que protegem você
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: KeyRound, t: 'Senha e código são só seus', d: 'Banco nenhum pede senha ou código do SMS por telefone.' },
            { icon: Banknote, t: 'Pressa é sinal de golpe', d: 'Não faça Pix ou transferência porque alguém mandou.' },
            { icon: PhoneOff, t: 'Na dúvida, desligue', d: 'Ligue você mesmo para o número do verso do cartão.' },
          ].map(({ icon: Icon, t, d }) => (
            <li key={t} className="card space-y-2">
              <Icon aria-hidden="true" className="h-10 w-10 text-brand-400" />
              <p className="text-lg font-bold">{t}</p>
              <p className="text-base text-fg-muted">{d}</p>
            </li>
          ))}
        </ul>
        <Link to="/protecao" className="btn-secondary">
          <Smartphone aria-hidden="true" className="h-6 w-6" />
          Ver todas as orientações contra golpes
        </Link>
      </section>
    </div>
  );
}
