export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <path d="M32 3 7 12v18c0 15.5 10.7 27.6 25 31 14.3-3.4 25-15.5 25-31V12L32 3Z" fill="#3b9eff" />
      <path d="M32 9.5 13 16.3V30c0 12.1 8 21.8 19 24.9 11-3.1 19-12.8 19-24.9V16.3L32 9.5Z" fill="#0a0f2e" />
      <path
        d="M24.5 20.5c1-1 2.6-1 3.6 0l2.6 2.6c1 1 1 2.6 0 3.6l-1.5 1.5a14 14 0 0 0 6.6 6.6l1.5-1.5c1-1 2.6-1 3.6 0l2.6 2.6c1 1 1 2.6 0 3.6l-1.6 1.6c-1.7 1.7-4.3 2.2-6.4 1.1A30 30 0 0 1 22 29.4c-1.1-2.1-.6-4.7 1.1-6.4l1.4-2.5Z"
        fill="#3b9eff"
      />
      <circle cx="46" cy="46" r="11" fill="#22c55e" stroke="#020420" strokeWidth="3" />
      <path d="m40.5 46 3.8 3.8 7.2-7.6" fill="none" stroke="#020420" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-lg font-bold tracking-tight text-white sm:text-xl">
        Verifica<span className="text-brand-400">Contato</span>
      </span>
    </span>
  );
}
