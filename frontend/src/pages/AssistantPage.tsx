import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Bot, Send, User } from 'lucide-react';
import { ErrorSummary, Notice, PageTitle, Spinner } from '../components/ui';
import { api, ApiError } from '../lib/api';
import { AI_DISCLAIMER } from '../../../shared/constants';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
  aviso?: string;
}

const EXAMPLES = [
  'Recebi uma ligação dizendo que minha conta será bloqueada. O que faço?',
  'Um funcionário pediu minha senha. Isso é normal?',
  'Recebi um código por SMS e pediram para informar. Devo passar?',
  'Uma pessoa pediu uma transferência para liberar minha conta. É seguro?',
  'Recebi uma mensagem dizendo que ganhei um prêmio. Como verifico?',
  'Como descubro o telefone oficial do meu banco?',
];

export function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastRef = useRef<HTMLLIElement>(null);
  const inputId = useId();

  useEffect(() => {
    lastRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, loading]);

  async function send(question: string) {
    const q = question.trim();
    if (!q) {
      setError('Escreva sua pergunta antes de enviar.');
      return;
    }
    setError(null);
    const history: Msg[] = [...messages, { role: 'user', content: q }];
    setMessages(history);
    setText('');
    setLoading(true);
    try {
      const res = await api<{ reply: string; aviso?: string }>('/assistant', {
        body: { mensagens: history.slice(-8).map(({ role, content }) => ({ role, content })) },
      });
      setMessages([...history, { role: 'assistant', content: res.reply, aviso: res.aviso }]);
    } catch (err) {
      setError((err as ApiError).message);
      setMessages(messages);
      setText(q);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(text);
  }

  return (
    <div className="container-page page-grid">
      <div className="page-aside">
      <PageTitle title="Ajuda VerificaContato">Ajuda VerificaContato</PageTitle>
      <p className="text-lg text-fg-muted">
        Recebeu uma ligação ou mensagem estranha? Escreva o que aconteceu e receba orientações em linguagem simples.
      </p>
      <Notice tone="warn" title="Nunca escreva aqui">
        <p>Senhas, códigos recebidos por SMS, CPF, número de cartão ou dados do banco. O assistente nunca vai pedir isso.</p>
      </Notice>
      <p className="text-base text-fg-muted">{AI_DISCLAIMER}</p>
      </div>

      <div className="page-main">
      {messages.length === 0 && (
        <section aria-labelledby="exemplos" className="space-y-3">
          <h2 id="exemplos" className="text-xl font-bold">
            Escolha uma pergunta ou escreva a sua:
          </h2>
          <ul className="grid gap-3">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <button
                  type="button"
                  className="w-full rounded-xl border-2 border-brand-200 bg-brand-50 p-4 text-left text-base hover:border-brand-500"
                  onClick={() => void send(ex)}
                  disabled={loading}
                >
                  {ex}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {messages.length > 0 && (
        <section aria-label="Conversa" aria-live="polite">
          <ol className="space-y-4">
            {messages.map((m, i) => (
              <li
                key={i}
                ref={i === messages.length - 1 ? lastRef : undefined}
                className={`flex gap-3 rounded-2xl p-4 text-base ${
                  m.role === 'user' ? 'ml-6 bg-brand-500 text-on-accent sm:ml-16' : 'mr-2 border-2 border-line bg-surface sm:mr-10'
                }`}
              >
                {m.role === 'user' ? (
                  <User aria-hidden="true" className="mt-1 h-7 w-7 shrink-0" />
                ) : (
                  <Bot aria-hidden="true" className="mt-1 h-7 w-7 shrink-0 text-brand-400" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="sr-only">{m.role === 'user' ? 'Você perguntou:' : 'Resposta da Ajuda VerificaContato:'}</p>
                  {m.aviso && <p className="mb-2 rounded-lg bg-warn-50 p-2 text-base text-warn-200">{m.aviso}</p>}
                  <div className="whitespace-pre-line break-words">{m.content.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^\s*[*-]\s+/gm, '• ')}</div>
                </div>
              </li>
            ))}
          </ol>
          {loading && (
            <div className="mt-4">
              <Spinner label="Preparando a resposta…" />
            </div>
          )}
        </section>
      )}

      <form onSubmit={onSubmit} className="card space-y-4">
        <label htmlFor={inputId} className="label">
          Sua pergunta
        </label>
        <textarea
          id={inputId}
          rows={3}
          maxLength={1500}
          className="input min-h-28"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ex.: Me ligaram dizendo que são do banco e pediram para instalar um aplicativo."
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send(text);
            }
          }}
        />
        <ErrorSummary message={error} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" className="btn-primary" disabled={loading}>
            <Send aria-hidden="true" className="h-6 w-6" />
            Enviar pergunta
          </button>
          {messages.length > 0 && (
            <button type="button" className="btn-ghost" onClick={() => setMessages([])} disabled={loading}>
              Começar nova conversa
            </button>
          )}
        </div>
      </form>
      </div>
    </div>
  );
}
