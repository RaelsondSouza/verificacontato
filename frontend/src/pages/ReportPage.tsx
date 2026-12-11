import { useId, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Send } from 'lucide-react';
import { focusFirstError, ErrorSummary, Notice, PageTitle, PhoneField, SelectField } from '../components/ui';
import { api, ApiError } from '../lib/api';
import { PHONE_ERROR_MESSAGES, maskPhoneInput, parsePhone } from '../../../shared/phone';
import { CONTACT_CHANNELS, REPORT_CATEGORIES } from '../../../shared/constants';

type Errors = Partial<Record<'phone' | 'confirm' | 'category' | 'channel' | 'date' | 'form', string>>;

export function ReportPage() {
  const [params] = useSearchParams();
  const initial = params.get('numero') ? maskPhoneInput(params.get('numero')!) : '';
  const [phone, setPhone] = useState(initial);
  const [confirm, setConfirm] = useState('');
  const [category, setCategory] = useState('');
  const [channel, setChannel] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [protocol, setProtocol] = useState<string | null>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const descId = useId();
  const dateId = useId();
  const today = new Date().toISOString().slice(0, 10);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    const a = parsePhone(phone);
    if (!a.ok) next.phone = PHONE_ERROR_MESSAGES[a.error];
    const b = parsePhone(confirm);
    if (!confirm) next.confirm = 'Digite o número novamente para confirmar.';
    else if (a.ok && (!b.ok || b.phone.digits !== a.phone.digits)) next.confirm = 'Os dois números estão diferentes.';
    if (!category) next.category = 'Escolha o que aconteceu.';
    if (!channel) next.channel = 'Escolha por onde o contato aconteceu.';
    if (date && date > today) next.date = 'A data não pode ser no futuro.';
    setErrors(next);
    if (Object.keys(next).length) {
      focusFirstError();
      return;
    }

    setSending(true);
    try {
      const res = await api<{ protocolo?: string }>('/reports', {
        body: {
          telefone: phone,
          confirmacao: confirm,
          categoria: category,
          canal: channel,
          dataAproximada: date || null,
          descricao: description.trim() || null,
          website: trap,
        },
      });
      setProtocol(res.protocolo ?? 'registrado');
      setTimeout(() => successRef.current?.focus(), 0);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.field === 'telefone') setErrors({ phone: apiErr.message });
      else if (apiErr.field === 'confirmacao') setErrors({ confirm: apiErr.message });
      else if (apiErr.field === 'dataAproximada') setErrors({ date: apiErr.message });
      else setErrors({ form: apiErr.message });
    } finally {
      setSending(false);
    }
  }

  if (protocol) {
    return (
      <div className="container-page page-grid">
        <div className="page-aside">
        <PageTitle title="Denúncia enviada">Denúncia enviada</PageTitle>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
          <Link to="/" className="btn-primary">
            Voltar para a consulta
          </Link>
          <Link to="/protecao" className="btn-secondary">
            Como se proteger de golpes
          </Link>
        </div>
        </div>
        <div className="page-main">
        <div ref={successRef} tabIndex={-1} className="outline-none">
          <Notice tone="ok" icon={CheckCircle2} title="Obrigado! Seu relato foi recebido." role="status">
            {protocol !== 'registrado' && (
              <p>
                Número do protocolo: <strong>{protocol}</strong>
              </p>
            )}
            <p>
              Ele será analisado pela nossa moderação. Os relatos aparecem nas consultas como <strong>informação da comunidade</strong>,
              sem identificar você.
            </p>
          </Notice>
        </div>
        <Notice tone="warn" title="Se você passou dados ou fez algum pagamento">
          <p>
            Ligue agora para o seu banco pelo número do verso do cartão, troque suas senhas e registre um boletim de ocorrência. Em
            caso de Pix, peça ao banco o MED (Mecanismo Especial de Devolução).
          </p>
        </Notice>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page page-grid">
      <div className="page-aside">
      <PageTitle title="Denunciar número suspeito">Denunciar número suspeito</PageTitle>
      <p className="text-lg text-fg-muted">
        Conte qual número tentou aplicar um golpe. Seu relato ajuda outras pessoas. Não é preciso se cadastrar.
      </p>
      <Notice tone="info" title="Para sua segurança">
        <p>
          <strong>Não escreva</strong> seu CPF, endereço, senhas, dados do banco ou documentos. Nós nunca pedimos essas informações.
        </p>
      </Notice>
      </div>

      <form onSubmit={onSubmit} noValidate className="card min-w-0 space-y-6">
        <PhoneField name="telefone" label="Número que entrou em contato" hint="Com DDD." value={phone} onChange={setPhone} error={errors.phone} />
        <PhoneField
          name="confirmacao"
          label="Digite novamente o mesmo número para confirmar"
          value={confirm}
          onChange={setConfirm}
          error={errors.confirm}
        />
        <SelectField
          label="O que aconteceu?"
          value={category}
          onChange={setCategory}
          placeholder="Escolha uma opção"
          options={Object.entries(REPORT_CATEGORIES).map(([value, label]) => ({ value, label }))}
          error={errors.category}
        />
        <fieldset>
          <legend className="label">Por onde foi o contato?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(CONTACT_CHANNELS).map(([value, label]) => (
              <label
                key={value}
                className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 text-base ${
                  channel === value ? 'border-brand-500 bg-brand-50 font-bold' : 'border-line-strong'
                }`}
              >
                <input
                  type="radio"
                  name="canal"
                  value={value}
                  checked={channel === value}
                  onChange={() => setChannel(value)}
                  className="h-6 w-6 accent-brand-500"
                  aria-invalid={errors.channel ? true : undefined}
                />
                {label}
              </label>
            ))}
          </div>
          {errors.channel && <p className="mt-2 text-base font-bold text-risk-300">{errors.channel}</p>}
        </fieldset>
        <div>
          <label htmlFor={dateId} className="label">
            Quando foi, aproximadamente? (opcional)
          </label>
          <input
            id={dateId}
            type="date"
            className={`input ${errors.date ? 'input-error' : ''}`}
            max={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={errors.date ? true : undefined}
          />
          {errors.date && <p className="mt-2 text-base font-bold text-risk-300">{errors.date}</p>}
        </div>
        <div>
          <label htmlFor={descId} className="label">
            Quer contar mais detalhes? (opcional)
          </label>
          <span id={`${descId}-hint`} className="hint">
            Exemplo: "Disse ser do banco e pediu o código que chegou por SMS." Até 600 caracteres. Não coloque dados pessoais.
          </span>
          <textarea
            id={descId}
            rows={4}
            maxLength={600}
            className="input min-h-32"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-describedby={`${descId}-hint ${descId}-count`}
          />
          <p id={`${descId}-count`} className="mt-1 text-base text-fg-muted">
            {description.length} de 600 caracteres
          </p>
        </div>
        {/* Campo-armadilha invisível para robôs. Pessoas não veem nem preenchem. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Não preencha este campo
            <input type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
          </label>
        </div>
        <ErrorSummary message={errors.form ?? (Object.keys(errors).length ? 'Corrija os campos marcados em vermelho.' : null)} />
        <button type="submit" className="btn-danger w-full text-lg sm:w-auto" disabled={sending}>
          <Send aria-hidden="true" className="h-6 w-6" />
          {sending ? 'Enviando…' : 'Enviar denúncia'}
        </button>
        <p className="text-base text-fg-muted">
          Ao enviar, você declara que o relato é verdadeiro. Relatos falsos ou ofensivos são removidos.{' '}
          <Link to="/privacidade" className="link">
            Como tratamos os dados
          </Link>
          .
        </p>
      </form>
    </div>
  );
}
