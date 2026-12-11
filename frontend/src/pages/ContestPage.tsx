import { useId, useState, type FormEvent } from 'react';
import { ErrorSummary, Notice, PageTitle, PhoneField } from '../components/ui';
import { api, ApiError } from '../lib/api';
import { PHONE_ERROR_MESSAGES, parsePhone } from '../../../shared/phone';

export function ContestPage() {
  const [phone, setPhone] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [protocol, setProtocol] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const msgId = useId();
  const emailId = useId();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    const a = parsePhone(phone);
    if (!a.ok) next.phone = PHONE_ERROR_MESSAGES[a.error];
    const b = parsePhone(confirm);
    if (a.ok && (!b.ok || b.phone.digits !== a.phone.digits)) next.confirm = 'Os dois números estão diferentes.';
    if (message.trim().length < 20) next.message = 'Explique o motivo com pelo menos 20 caracteres.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSending(true);
    try {
      const res = await api<{ protocolo?: string }>('/contestations', {
        body: { telefone: phone, confirmacao: confirm, mensagem: message, email },
      });
      setProtocol(res.protocolo ?? 'registrado');
    } catch (err) {
      setErrors({ form: (err as ApiError).message });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="container-page page-grid">
      <div className="page-aside">
      <PageTitle title="Pedir correção ou contestar">Pedir correção ou contestar</PageTitle>
      <p className="text-lg text-fg-muted">
        Acha que um número foi relatado por engano, ou que uma informação oficial está errada? Explique aqui. A moderação vai
        analisar e registrar a decisão.
      </p>
      </div>
      <div className="page-main">
      {protocol ? (
        <Notice tone="ok" title="Pedido recebido" role="status">
          {protocol !== 'registrado' && (
            <p>
              Protocolo: <strong>{protocol}</strong>
            </p>
          )}
          <p>Vamos analisar o pedido. Se você deixou um e-mail, poderemos responder por ele.</p>
        </Notice>
      ) : (
        <form onSubmit={onSubmit} noValidate className="card space-y-6">
          <PhoneField name="telefone" label="Número de telefone" value={phone} onChange={setPhone} error={errors.phone} />
          <PhoneField name="confirmacao" label="Digite o número novamente" value={confirm} onChange={setConfirm} error={errors.confirm} />
          <div>
            <label htmlFor={msgId} className="label">
              O que está errado?
            </label>
            <textarea
              id={msgId}
              rows={5}
              maxLength={1500}
              className={`input min-h-36 ${errors.message ? 'input-error' : ''}`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-invalid={errors.message ? true : undefined}
            />
            {errors.message && <p className="mt-2 text-base font-bold text-risk-300">{errors.message}</p>}
          </div>
          <div>
            <label htmlFor={emailId} className="label">
              E-mail para resposta (opcional)
            </label>
            <input id={emailId} type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <ErrorSummary message={errors.form ?? null} />
          <button type="submit" className="btn-primary" disabled={sending}>
            {sending ? 'Enviando…' : 'Enviar pedido'}
          </button>
        </form>
      )}
      </div>
    </div>
  );
}
