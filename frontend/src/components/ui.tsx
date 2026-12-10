import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, XCircle } from 'lucide-react';
import { maskPhoneInput } from '../../../shared/phone';
import { SPOOFING_NOTICE } from '../../../shared/constants';

/** Leva o foco ao primeiro campo com erro (depois que a tela for atualizada). */
export function focusFirstError() {
  setTimeout(() => {
    const el = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    el?.focus();
  }, 0);
}

/** Define o título da aba e leva o foco ao título da página (ajuda leitores de tela). */
export function PageTitle({ children, title, className = '' }: { children: ReactNode; title: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${title} — VerificaContato`;
    ref.current?.focus({ preventScroll: false });
  }, [title]);
  return (
    <h1 ref={ref} tabIndex={-1} className={`${/\btext-\d?xl\b/.test(className) ? '' : 'text-2xl sm:text-3xl'} font-bold leading-tight text-white outline-none ${className}`}>
      {children}
    </h1>
  );
}

type Tone = 'info' | 'ok' | 'warn' | 'risk' | 'neutral';
const toneStyles: Record<Tone, string> = {
  info: 'border-brand-500 bg-brand-50 text-white',
  ok: 'border-ok-500 bg-ok-50 text-ok-300',
  warn: 'border-warn-500 bg-warn-50 text-warn-200',
  risk: 'border-risk-400 bg-risk-50 text-risk-300',
  neutral: 'border-line-strong bg-surface-2 text-slate-100',
};
const toneIcons: Record<Tone, typeof Info> = {
  info: Info,
  ok: CheckCircle2,
  warn: AlertTriangle,
  risk: ShieldAlert,
  neutral: Info,
};

export function Notice({
  tone = 'info',
  title,
  children,
  role,
  icon,
}: {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  role?: 'alert' | 'status';
  icon?: typeof Info;
}) {
  const Icon = icon ?? toneIcons[tone];
  return (
    <div role={role} className={`flex gap-4 rounded-xl border border-l-4 p-4 sm:p-5 ${toneStyles[tone]}`}>
      <Icon aria-hidden="true" className="mt-1 h-8 w-8 shrink-0" strokeWidth={2.5} />
      <div className="min-w-0 flex-1 space-y-2 text-base">
        {title && <p className="text-lg font-bold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export function SpoofingNotice() {
  return (
    <Notice tone="neutral" title="Importante: números podem ser falsificados">
      <p>{SPOOFING_NOTICE}</p>
    </Notice>
  );
}

export function ErrorSummary({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex gap-3 rounded-xl border-2 border-risk-400 bg-risk-50 p-4 text-base text-risk-300">
      <XCircle aria-hidden="true" className="mt-1 h-7 w-7 shrink-0" />
      <p className="font-bold">{message}</p>
    </div>
  );
}

export function PhoneField({
  label,
  hint,
  value,
  onChange,
  error,
  autoFocus,
  name,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  autoFocus?: boolean;
  name: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {hint && (
        <span id={`${id}-hint`} className="hint">
          {hint}
        </span>
      )}
      <input
        id={id}
        name={name}
        type="tel"
        inputMode="tel"
        autoComplete="off"
        autoFocus={autoFocus}
        className={`input text-xl tracking-wide ${error ? 'input-error' : ''}`}
        placeholder="(11) 98765-4321"
        value={value}
        onChange={(e) => onChange(maskPhoneInput(e.target.value))}
        onPaste={(e) => {
          e.preventDefault();
          onChange(maskPhoneInput(e.clipboardData.getData('text')));
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined}
      />
      {error && (
        <p id={`${id}-error`} className="mt-2 flex gap-2 text-base font-bold text-risk-300">
          <XCircle aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export function SelectField({
  label,
  hint,
  value,
  onChange,
  options,
  error,
  placeholder,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
  error?: string | null;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {hint && (
        <span id={`${id}-hint`} className="hint">
          {hint}
        </span>
      )}
      <select
        id={id}
        className={`input ${error ? 'input-error' : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-base font-bold text-risk-300">
          {error}
        </p>
      )}
    </div>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <p role="status" className="flex items-center gap-3 text-base text-slate-300">
      <span aria-hidden="true" className="h-6 w-6 animate-spin rounded-full border-4 border-brand-200 border-t-brand-400" />
      {label}
    </p>
  );
}

/** Lista "Recebi uma ligação suspeita. O que devo fazer?" */
export function EmergencySteps({ compact = false }: { compact?: boolean }) {
  const steps = [
    'Não forneça senhas.',
    'Não informe códigos recebidos por SMS.',
    'Não faça transferências ou Pix sob pressão.',
    'Não instale aplicativos pedidos por desconhecidos.',
    'Desligue a ligação.',
    'Procure o canal oficial da instituição (aplicativo, site digitado por você ou o número do verso do cartão).',
  ];
  return (
    <ol className={`space-y-3 ${compact ? 'text-base' : 'text-lg'}`}>
      {steps.map((s, i) => (
        <li key={s} className="flex gap-4">
          <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-risk-700 text-base font-bold text-white">
            {i + 1}
          </span>
          <span className="pt-1">{s}</span>
        </li>
      ))}
    </ol>
  );
}
