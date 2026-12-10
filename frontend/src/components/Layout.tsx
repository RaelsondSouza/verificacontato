import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BookOpen, Flag, Menu, MessageCircle, Search, Type, Users, X } from 'lucide-react';
import { Logo } from './Logo';

const NAV = [
  { to: '/', label: 'Consultar número', icon: Search, end: true },
  { to: '/denunciar', label: 'Denunciar número', icon: Flag },
  { to: '/comunidade', label: 'Números reportados', icon: Users },
  { to: '/ajuda', label: 'Ajuda VerificaContato', icon: MessageCircle },
  { to: '/protecao', label: 'Como se proteger', icon: BookOpen },
];

function useLargeText() {
  const [large, setLarge] = useState(() => {
    try {
      return localStorage.getItem('vc-texto') === 'grande';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    document.documentElement.dataset.texto = large ? 'grande' : 'normal';
    try {
      localStorage.setItem('vc-texto', large ? 'grande' : 'normal');
    } catch {
      /* navegação privada: ignora */
    }
  }, [large]);
  return [large, setLarge] as const;
}

export function Layout() {
  const [large, setLarge] = useLargeText();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-brand-900 focus:px-6 focus:py-4 focus:text-lg focus:font-bold focus:text-white"
      >
        Pular para o conteúdo
      </a>

      <header className="border-b-4 border-brand-700 bg-white">
        <div className="container-wide flex flex-wrap items-center justify-between gap-3 py-3">
          <Link to="/" className="rounded-xl no-underline" aria-label="VerificaContato — página inicial">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLarge(!large)}
              aria-pressed={large}
              className="btn-ghost min-h-12 border-2 border-slate-300 no-underline"
            >
              <Type aria-hidden="true" className="h-6 w-6" />
              {large ? 'Texto normal' : 'Texto maior'}
            </button>
            <button
              type="button"
              className="btn-ghost min-h-12 border-2 border-slate-300 no-underline lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="menu-principal"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
              Menu
            </button>
          </div>
        </div>
        <nav aria-label="Menu principal" className="border-t border-slate-200 bg-brand-50">
          <ul
            id="menu-principal"
            className={`container-wide ${menuOpen ? 'flex' : 'hidden'} flex-col gap-1 py-2 lg:flex lg:flex-row lg:flex-wrap lg:gap-2`}
          >
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-12 items-center gap-2 rounded-xl px-4 py-2 text-lg font-bold no-underline ${
                      isActive ? 'bg-brand-700 text-white' : 'text-brand-900 hover:bg-brand-100'
                    }`
                  }
                >
                  <Icon aria-hidden="true" className="h-6 w-6" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="conteudo" className="flex-1 py-8 sm:py-10">
        <Outlet />
      </main>

      <footer className="mt-10 border-t-4 border-brand-700 bg-brand-900 text-white">
        <div className="container-wide grid gap-8 py-10 sm:grid-cols-3">
          <div>
            <p className="text-xl font-bold">VerificaContato</p>
            <p className="mt-2 text-base text-brand-100">
              Serviço gratuito de prevenção contra golpes telefônicos. Não somos ligados a bancos, empresas ou governo.
            </p>
          </div>
          <nav aria-label="Informações institucionais">
            <ul className="space-y-2 text-lg">
              <li><Link className="text-white underline underline-offset-4" to="/sobre">Sobre e limites do serviço</Link></li>
              <li><Link className="text-white underline underline-offset-4" to="/privacidade">Política de privacidade</Link></li>
              <li><Link className="text-white underline underline-offset-4" to="/contestar">Pedir correção ou contestar</Link></li>
            </ul>
          </nav>
          <div className="text-base text-brand-100">
            <p className="font-bold text-white">Em caso de golpe:</p>
            <p className="mt-1">Ligue para o seu banco pelo número do verso do cartão e registre um boletim de ocorrência. Em emergência, ligue 190.</p>
          </div>
        </div>
        <p className="container-wide border-t border-brand-800 py-4 text-base text-brand-100">
          Antes de confiar, verifique. Sua segurança começa com um número.
        </p>
      </footer>
    </div>
  );
}
