import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, Flag, Menu, MessageCircle, Moon, Search, Sun, Users, X } from 'lucide-react';
import { Logo } from './Logo';

const NAV = [
  { to: '/', label: 'Consultar número', icon: Search, end: true },
  { to: '/denunciar', label: 'Denunciar número', icon: Flag },
  { to: '/comunidade', label: 'Números reportados', icon: Users },
  { to: '/ajuda', label: 'Ajuda', icon: MessageCircle },
  { to: '/protecao', label: 'Como se proteger', icon: BookOpen },
];

/** Tamanhos de texto disponíveis, do menor para o maior. "normal" (16px) é o padrão. */
export const TEXT_SIZES = ['pequeno', 'normal', 'grande', 'maior', 'enorme'] as const;
type TextSize = (typeof TEXT_SIZES)[number];
const SIZE_LABELS: Record<TextSize, string> = {
  pequeno: 'pequeno',
  normal: 'normal',
  grande: 'grande',
  maior: 'maior',
  enorme: 'muito grande',
};

function useTextSize() {
  const [size, setSize] = useState<TextSize>(() => {
    try {
      const saved = localStorage.getItem('vc-texto') as TextSize | null;
      return saved && TEXT_SIZES.includes(saved) ? saved : 'normal';
    } catch {
      return 'normal';
    }
  });
  useEffect(() => {
    document.documentElement.dataset.texto = size;
    try {
      localStorage.setItem('vc-texto', size);
    } catch {
      /* navegação privada: ignora */
    }
  }, [size]);
  const index = TEXT_SIZES.indexOf(size);
  return {
    size,
    canDecrease: index > 0,
    canIncrease: index < TEXT_SIZES.length - 1,
    decrease: () => setSize(TEXT_SIZES[Math.max(0, index - 1)]),
    increase: () => setSize(TEXT_SIZES[Math.min(TEXT_SIZES.length - 1, index + 1)]),
  };
}

function TextSizeControl() {
  const t = useTextSize();
  const btn =
    'flex h-11 min-w-11 items-center justify-center rounded-md px-2 font-bold text-fg hover:bg-surface-3 disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <div role="group" aria-label="Tamanho do texto" className="flex items-center gap-1 rounded-lg border border-line bg-surface p-0.5">
      <button type="button" className={`${btn} text-sm`} onClick={t.decrease} disabled={!t.canDecrease} aria-label="Diminuir o texto">
        A−
      </button>
      <span className="hidden whitespace-nowrap px-2 text-xs text-fg-muted sm:inline xl:hidden 2xl:inline" aria-live="polite">
        Texto {SIZE_LABELS[t.size]}
      </span>
      <button type="button" className={`${btn} text-lg`} onClick={t.increase} disabled={!t.canIncrease} aria-label="Aumentar o texto">
        A+
      </button>
    </div>
  );
}

type Theme = 'escuro' | 'claro';

/** Lê o tema salvo (padrão: escuro). Também usado em main.tsx para aplicar o tema antes de desenhar a página. */
export function savedTheme(): Theme {
  try {
    return localStorage.getItem('vc-tema') === 'claro' ? 'claro' : 'escuro';
  } catch {
    return 'escuro';
  }
}

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(savedTheme);
  useEffect(() => {
    document.documentElement.dataset.tema = theme;
    try {
      localStorage.setItem('vc-tema', theme);
    } catch {
      /* navegação privada: ignora */
    }
  }, [theme]);
  const next: Theme = theme === 'escuro' ? 'claro' : 'escuro';
  const Icon = next === 'claro' ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Mudar para o tema ${next}`}
      title={`Mudar para o tema ${next}`}
      className="flex h-12 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-semibold text-fg hover:bg-surface-3"
    >
      <Icon aria-hidden="true" className="h-5 w-5" />
      <span className="whitespace-nowrap xl:hidden 2xl:inline">Tema {next}</span>
    </button>
  );
}

function NavItems({ vertical, onNavigate }: { vertical?: boolean; onNavigate?: () => void }) {
  return (
    <>
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-2 whitespace-nowrap rounded-lg font-medium no-underline transition-colors ${
                vertical ? 'min-h-14 px-4 text-lg' : 'min-h-11 px-2.5 text-sm 2xl:px-3'
              } ${isActive ? 'bg-brand-50 text-brand-400 ring-1 ring-brand-200' : 'text-fg-muted hover:bg-surface-2 hover:text-fg'}`
            }
          >
            <Icon aria-hidden="true" className={vertical ? 'h-6 w-6' : 'h-4 w-4'} />
            {label}
          </NavLink>
        </li>
      ))}
    </>
  );
}

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  // Fecha o menu ao trocar de página.
  useEffect(() => setMenuOpen(false), [location.pathname]);

  // Esc fecha o menu e devolve o foco ao botão "Menu".
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-500 focus:px-6 focus:py-4 focus:font-bold focus:text-on-accent"
      >
        Pular para o conteúdo
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 sm:flex-nowrap sm:px-6 xl:gap-x-5 xl:px-[clamp(1.5rem,calc(15vw-10.5rem),3rem)] 2xl:gap-x-10">
          <Link to="/" className="shrink-0 rounded-lg no-underline" aria-label="VerificaContato — página inicial">
            <Logo />
          </Link>

          {/* Menu em linha nas telas grandes */}
          <nav aria-label="Menu principal" className="nav-inline hidden xl:mx-auto xl:block">
            <ul className="flex items-center gap-1">
              <NavItems />
            </ul>
          </nav>

          <div className="order-last flex w-full flex-wrap justify-center gap-2 sm:order-none sm:w-auto sm:flex-nowrap">
            <TextSizeControl />
            <ThemeToggle />
          </div>
          <button
              ref={menuButton}
              type="button"
              className="menu-btn flex h-12 items-center gap-2 rounded-lg border border-line bg-surface px-4 font-semibold text-fg hover:bg-surface-3 xl:hidden"
              aria-expanded={menuOpen}
              aria-controls="menu-celular"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
              {menuOpen ? 'Fechar' : 'Menu'}
            </button>
        </div>

        {/* Menu do celular/tablet: lista grande, um item por linha */}
        {menuOpen && (
          <nav id="menu-celular" aria-label="Menu principal" className="menu-panel max-h-[70vh] overflow-y-auto border-t border-line bg-surface xl:hidden">
            <ul className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6">
              <NavItems vertical onNavigate={() => setMenuOpen(false)} />
            </ul>
          </nav>
        )}
      </header>

      <main id="conteudo" className="flex-1 py-10 sm:py-14">
        <Outlet />
      </main>

      <footer className="mt-12 border-t border-line bg-surface">
        <div className="container-wide grid gap-8 py-10 sm:grid-cols-3">
          <div>
            <Logo />
            <p className="mt-3 text-sm text-fg-muted">
              Serviço gratuito de prevenção contra golpes telefônicos. Não somos ligados a bancos, empresas ou governo.
            </p>
          </div>
          <nav aria-label="Informações institucionais">
            <ul className="space-y-2">
              <li><Link className="link" to="/sobre">Sobre e limites do serviço</Link></li>
              <li><Link className="link" to="/privacidade">Política de privacidade</Link></li>
              <li><Link className="link" to="/contestar">Pedir correção ou contestar</Link></li>
            </ul>
          </nav>
          <div className="text-sm text-fg-muted">
            <p className="font-semibold text-fg">Em caso de golpe:</p>
            <p className="mt-1">Ligue para o seu banco pelo número do verso do cartão e registre um boletim de ocorrência. Em emergência, ligue 190.</p>
          </div>
        </div>
        <p className="container-wide border-t border-line py-4 text-sm text-fg-subtle">
          Antes de confiar, verifique. Sua segurança começa com um número.
        </p>
      </footer>
    </div>
  );
}
