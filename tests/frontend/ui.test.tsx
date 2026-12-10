// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import axe from 'axe-core';
import { HomePage } from '../../frontend/src/pages/HomePage';
import { ReportPage } from '../../frontend/src/pages/ReportPage';
import { ProtectionPage } from '../../frontend/src/pages/ProtectionPage';
import { AssistantPage } from '../../frontend/src/pages/AssistantPage';
import { LookupResultView } from '../../frontend/src/components/LookupResultView';
import type { LookupResult } from '../../frontend/src/lib/api';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } }, // jsdom não calcula estilos; contraste verificado no navegador
  });
  const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(summary).toEqual([]);
}

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (url: string) => {
    if (url.endsWith('/api/institutions')) {
      return new Response(JSON.stringify([{ id: 1, nome: 'Banco do Brasil', categoria: 'banco', site: 'https://www.bb.com.br' }]));
    }
    return new Response(JSON.stringify({}), { status: 500 });
  });
  vi.stubGlobal('fetch', fetchMock);
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('Página inicial', () => {
  it('tem os dois campos de telefone com rótulos e não tem violações de acessibilidade', async () => {
    const { container } = wrap(<HomePage />);
    expect(screen.getByLabelText('Digite o número de telefone que entrou em contato com você.')).toBeInTheDocument();
    expect(screen.getByLabelText('Digite novamente o mesmo número para confirmar.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Verificar número/ })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('option', { name: 'Banco do Brasil' })).toBeInTheDocument());
    await expectNoAxeViolations(container);
  });

  it('aplica a máscara e bloqueia números diferentes sem chamar o servidor', async () => {
    const user = userEvent.setup();
    wrap(<HomePage />);
    const a = screen.getByLabelText('Digite o número de telefone que entrou em contato com você.');
    const b = screen.getByLabelText('Digite novamente o mesmo número para confirmar.');
    await user.type(a, '11987654321');
    expect(a).toHaveValue('(11) 98765-4321');
    await user.type(b, '11987654320');
    await user.click(screen.getByRole('button', { name: /Verificar número/ }));
    expect(await screen.findByText(/Os dois números estão diferentes/)).toBeInTheDocument();
    expect(b).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalledWith('/api/lookup', expect.anything());
  });

  it('explica a falta de DDD', async () => {
    const user = userEvent.setup();
    wrap(<HomePage />);
    await user.type(screen.getByLabelText('Digite o número de telefone que entrou em contato com você.'), '987654321');
    await user.type(screen.getByLabelText('Digite novamente o mesmo número para confirmar.'), '987654321');
    await user.click(screen.getByRole('button', { name: /Verificar número/ }));
    expect(await screen.findByText(/Falta o DDD/)).toBeInTheDocument();
  });

  it('mostra "Verificando…", depois o resultado no mesmo bloco e "Nova busca" volta ao formulário vazio', async () => {
    let respond: (r: Response) => void = () => {};
    fetchMock.mockImplementation((url: string) => {
      if (url.endsWith('/api/institutions')) return Promise.resolve(new Response('[]'));
      if (url.endsWith('/api/lookup')) return new Promise<Response>((r) => (respond = r));
      return Promise.resolve(new Response('{}', { status: 500 }));
    });
    const user = userEvent.setup();
    const { container } = wrap(<HomePage />);
    await user.type(screen.getByLabelText('Digite o número de telefone que entrou em contato com você.'), '40040001');
    await user.type(screen.getByLabelText('Digite novamente o mesmo número para confirmar.'), '40040001');
    await user.click(screen.getByRole('button', { name: /Verificar número/ }));

    expect(await screen.findByRole('status')).toHaveTextContent('Verificando…');
    expect(screen.queryByRole('button', { name: /Verificar número/ })).not.toBeInTheDocument();

    respond(new Response(JSON.stringify(base)));
    const heading = await screen.findByRole('heading', { name: /Resultado para 4004-0001/ });
    expect(heading).toHaveFocus();
    expect(screen.queryByText('Verificando…')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole('button', { name: 'Nova busca' }));
    const phone = screen.getByLabelText('Digite o número de telefone que entrou em contato com você.');
    expect(phone).toHaveValue('');
    expect(phone).toHaveFocus();
    expect(screen.queryByRole('heading', { name: /Resultado para/ })).not.toBeInTheDocument();
  });
});

const base: LookupResult = {
  telefone: { digitos: '40040001', formatado: '4004-0001', tipo: 'servico_capitais' },
  oficial: [],
  relatos: { total: 0, analisados: 0, aguardandoAnalise: 0, categorias: [], canais: [], primeiroMes: null, ultimoMes: null, porMes: [] },
  alertas: [],
  instituicaoSelecionada: null,
};

describe('Estados do resultado', () => {
  it('A — encontrado em fonte oficial, com fonte, data e aviso de spoofing', async () => {
    const { container } = wrap(
      <LookupResultView
        result={{
          ...base,
          oficial: [
            {
              instituicao: 'Banco do Brasil',
              instituicaoId: 1,
              site: 'https://www.bb.com.br',
              tipoContato: 'Central de Relacionamento BB — capitais',
              descricao: null,
              fonte: 'https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/',
              dataConsultaFonte: '2026-12-10',
              ultimaVerificacao: '2026-12-10',
            },
          ],
        }}
      />,
    );
    expect(screen.getByText('Este número consta entre os contatos oficiais publicados pela instituição na fonte consultada.')).toBeInTheDocument();
    expect(screen.getByText('10/12/2026')).toBeInTheDocument();
    expect(screen.getByText(/não garante a autenticidade de quem entrou em contato/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('resultado enxuto: detalhes recolhidos e links de "Como proceder?"', async () => {
    const { container } = wrap(<LookupResultView result={base} />);
    const details = container.querySelector('details');
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByText('Ver detalhes da consulta')).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Como proceder?' });
    expect(within(nav).getByRole('link', { name: /Recebi uma ligação suspeita/ })).toHaveAttribute('href', '/protecao#emergencia');
    expect(within(nav).getByRole('link', { name: /Denunciar este número/ })).toHaveAttribute('href', '/denunciar?numero=40040001');
    expect(within(nav).getByRole('link', { name: /Ajuda VerificaContato/ })).toHaveAttribute('href', '/ajuda');
    expect(screen.getByText(/não garante a autenticidade de quem entrou em contato/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('B — não confirmado, sem afirmar que é golpe', () => {
    wrap(<LookupResultView result={base} />);
    expect(screen.getByText('Não encontramos esse número nas fontes oficiais consultadas.')).toBeInTheDocument();
    expect(screen.getByText(/Isso não significa necessariamente que seja um golpe/)).toBeInTheDocument();
  });

  it('C e D — relatos e alerta analisado aparecem diferenciados', async () => {
    const { container } = wrap(
      <LookupResultView
        result={{
          ...base,
          relatos: {
            total: 3,
            analisados: 1,
            aguardandoAnalise: 2,
            categorias: [{ categoria: 'pix_transferencia', rotulo: 'Pediu transferência ou Pix', quantidade: 3 }],
            canais: [{ canal: 'ligacao', rotulo: 'Ligação', quantidade: 3 }],
            primeiroMes: '2026-10',
            ultimoMes: '2026-12',
            porMes: [],
          },
          alertas: [{ natureza: 'Golpe do falso Pix', justificativa: 'Padrão repetido', origem: 'Moderação', dataAnalise: '2026-12-09', situacao: 'ativo' }],
        }}
      />,
    );
    expect(screen.getByText('Alerta analisado pela nossa equipe')).toBeInTheDocument();
    expect(screen.getByText('Existem relatos de possíveis atividades suspeitas associados a este número.')).toBeInTheDocument();
    expect(screen.getByText(/Relatos são enviados por usuários e não são prova de fraude/)).toBeInTheDocument();
    expect(screen.getByText(/outubro de 2026/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe('Outras páginas sem violações de acessibilidade', () => {
  it('Denunciar número', async () => {
    const { container } = wrap(<ReportPage />);
    expect(screen.queryByLabelText(/CPF/)).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
  it('Como se proteger (com seção de emergência)', async () => {
    const { container } = wrap(<ProtectionPage />);
    expect(screen.getByRole('heading', { name: 'Recebi uma ligação suspeita. O que devo fazer?' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
  it('Ajuda VerificaContato', async () => {
    const { container } = wrap(<AssistantPage />);
    expect(screen.getByText(/pode cometer erros/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe('Cabeçalho: tamanho do texto e menu', () => {
  it('começa no tamanho normal, diminui e aumenta, e respeita os limites', async () => {
    const { Layout } = await import('../../frontend/src/components/Layout');
    localStorage.clear();
    const user = userEvent.setup();
    wrap(<Layout />);
    const html = document.documentElement;
    expect(html.dataset.texto).toBe('normal');
    const menos = screen.getByRole('button', { name: 'Diminuir o texto' });
    const mais = screen.getByRole('button', { name: 'Aumentar o texto' });
    await user.click(menos);
    expect(html.dataset.texto).toBe('pequeno');
    expect(menos).toBeDisabled();
    for (let i = 0; i < 4; i++) await user.click(mais);
    expect(html.dataset.texto).toBe('enorme');
    expect(mais).toBeDisabled();
    expect(localStorage.getItem('vc-texto')).toBe('enorme');
  });

  it('abre o menu pelo botão, fecha com Esc e devolve o foco', async () => {
    const { Layout } = await import('../../frontend/src/components/Layout');
    const user = userEvent.setup();
    const { container } = wrap(<Layout />);
    const botao = screen.getByRole('button', { name: 'Menu' });
    expect(botao).toHaveAttribute('aria-expanded', 'false');
    await user.click(botao);
    expect(botao).toHaveAttribute('aria-expanded', 'true');
    expect(container.querySelector('#menu-celular')).not.toBeNull();
    await user.keyboard('{Escape}');
    expect(container.querySelector('#menu-celular')).toBeNull();
    expect(botao).toHaveFocus();
    await expectNoAxeViolations(container);
  });
});

describe('Cabeçalho: tema claro e escuro', () => {
  it('começa no tema escuro, alterna para o claro e guarda a escolha', async () => {
    const { Layout } = await import('../../frontend/src/components/Layout');
    localStorage.clear();
    const user = userEvent.setup();
    const { container } = wrap(<Layout />);
    const html = document.documentElement;
    expect(html.dataset.tema).toBe('escuro');
    await user.click(screen.getByRole('button', { name: 'Mudar para o tema claro' }));
    expect(html.dataset.tema).toBe('claro');
    expect(localStorage.getItem('vc-tema')).toBe('claro');
    await user.click(screen.getByRole('button', { name: 'Mudar para o tema escuro' }));
    expect(html.dataset.tema).toBe('escuro');
    await expectNoAxeViolations(container);
  });
});
