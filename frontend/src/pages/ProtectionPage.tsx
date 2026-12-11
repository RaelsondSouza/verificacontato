import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { EmergencySteps, PageTitle } from '../components/ui';

const TOPICS = [
  {
    id: 'falso-funcionario',
    title: 'Falso funcionário de banco',
    how: 'Alguém liga dizendo ser do seu banco, fala seu nome e às vezes parte dos seus dados, para parecer confiável.',
    example: '"Aqui é do setor de segurança do banco. Identificamos uma compra suspeita no seu cartão. Vou precisar confirmar seus dados."',
    todo: 'Desligue. Ligue você mesmo para o número do verso do cartão ou abra o aplicativo oficial do banco.',
  },
  {
    id: 'falsa-central',
    title: 'Golpe da falsa central',
    how: 'O golpista pede para você ligar para uma "central" ou diz que vai transferir a ligação. Às vezes o número que aparece na tela é parecido com o do banco.',
    example: '"Para cancelar a compra, ligue agora para a nossa central no número que vou passar."',
    todo: 'Nunca ligue para números passados por quem entrou em contato. Use só o número do cartão, do aplicativo ou do site oficial.',
  },
  {
    id: 'whatsapp',
    title: 'Golpe do WhatsApp',
    how: 'Alguém usa a foto de um parente ou amigo, diz que trocou de número e pede dinheiro com urgência.',
    example: '"Oi, mãe! Esse é meu número novo. Preciso pagar uma conta hoje, você me empresta? Amanhã eu devolvo."',
    todo: 'Ligue para o número antigo da pessoa ou faça uma pergunta que só ela saberia. Não transfira nada antes de confirmar.',
  },
  {
    id: 'suporte-tecnico',
    title: 'Falso suporte técnico',
    how: 'Pedem para você instalar um aplicativo para "resolver um problema". Esse aplicativo deixa o golpista controlar seu celular ou computador.',
    example: '"Seu celular está com vírus. Instale este aplicativo para nossa equipe resolver."',
    todo: 'Não instale nada pedido por desconhecidos. Se já instalou, desligue a internet e peça ajuda a alguém de confiança e ao seu banco.',
  },
  {
    id: 'pix',
    title: 'Golpe do Pix',
    how: 'Pedem um Pix para "liberar", "proteger" ou "regularizar" sua conta, para pagar uma taxa de prêmio ou para devolver um valor "enviado por engano".',
    example: '"Sua conta foi invadida. Transfira o dinheiro para esta conta segura até resolvermos."',
    todo: 'Não existe "conta segura". Não transfira. Se já transferiu, ligue para o seu banco e peça o MED (Mecanismo Especial de Devolução).',
  },
  {
    id: 'senhas',
    title: 'Pedido de senha',
    how: 'Pedem sua senha do banco, do cartão ou do aplicativo, dizendo que é para "confirmar" ou "cancelar" algo.',
    example: '"Para cancelar a compra, digite sua senha no teclado do telefone."',
    todo: 'Nenhum banco pede senha por telefone, mensagem ou WhatsApp. Desligue.',
  },
  {
    id: 'codigos',
    title: 'Compartilhamento de códigos',
    how: 'Você recebe um código por SMS ou WhatsApp e alguém pede que você informe. Com ele, o golpista entra na sua conta ou no seu WhatsApp.',
    example: '"Enviamos um código para seu celular. Me fala qual é para eu concluir o atendimento."',
    todo: 'Nunca informe códigos a ninguém. Eles servem só para você.',
  },
  {
    id: 'links',
    title: 'Links maliciosos',
    how: 'Mensagens com links falsos sobre entregas, prêmios, dívidas ou bloqueio de conta levam a sites que imitam empresas reais.',
    example: '"Sua encomenda está retida. Pague a taxa neste link: ..."',
    todo: 'Não clique. Digite você mesmo o endereço do site oficial no navegador ou use o aplicativo oficial.',
  },
  {
    id: 'falsos-atendentes',
    title: 'Falsos atendentes de empresas',
    how: 'Golpistas fingem ser de lojas, operadoras, empresas de energia ou órgãos públicos para cobrar dívidas falsas ou pedir dados.',
    example: '"Sua conta de luz está atrasada e será cortada hoje. Pague agora por este Pix."',
    todo: 'Confira a cobrança no site ou aplicativo oficial da empresa, ou na sua fatura.',
  },
];

export function ProtectionPage() {
  // Links como /protecao#emergencia (vindos do resultado da consulta) abrem direto na seção certa.
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) {
      el.scrollIntoView({ block: 'start' });
      const h = el.matches('h1,h2,h3') ? el : el.querySelector<HTMLElement>('h2,h3');
      h?.setAttribute('tabindex', '-1');
      h?.focus({ preventScroll: true });
    }
  }, [hash]);

  return (
    <div className="container-page space-y-8">
      <PageTitle title="Como se proteger de golpes">Como se proteger de golpes</PageTitle>
      <p className="text-lg text-fg-muted">
        Golpistas usam pressa, medo e a confiança em nomes conhecidos. Conheça os golpes mais comuns. Os exemplos abaixo são
        fictícios.
      </p>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
      <section aria-labelledby="emergencia" className="card space-y-4 border-4 border-risk-400 bg-risk-50">
        <h2 id="emergencia" className="scroll-mt-28 outline-none text-2xl font-bold text-risk-300">
          Recebi uma ligação suspeita. O que devo fazer?
        </h2>
        <EmergencySteps />
      </section>

      <nav aria-labelledby="indice" className="card">
        <h2 id="indice" className="mb-3 text-xl font-bold">
          Escolha um assunto
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {TOPICS.map((t) => (
            <li key={t.id}>
              <a href={`#${t.id}`} className="link text-base">
                {t.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {TOPICS.map((t) => (
        <section key={t.id} id={t.id} aria-labelledby={`${t.id}-t`} className="card scroll-mt-28 space-y-3">
          <h2 id={`${t.id}-t`} className="text-xl font-bold text-fg">
            {t.title}
          </h2>
          <p className="text-base">
            <strong>Como funciona: </strong>
            {t.how}
          </p>
          <blockquote className="rounded-xl border-l-8 border-warn-500 bg-warn-50 p-4 text-base italic text-warn-200">
            <span className="sr-only">Exemplo fictício: </span>
            {t.example}
          </blockquote>
          <p className="text-base">
            <strong>O que fazer: </strong>
            {t.todo}
          </p>
        </section>
      ))}
      </div>

      <section className="card space-y-3 bg-brand-50">
        <h2 className="text-xl font-bold text-fg">Se você já caiu em um golpe</h2>
        <ol className="ml-6 list-decimal space-y-2 text-base">
          <li>Ligue imediatamente para o seu banco pelo número do verso do cartão.</li>
          <li>Troque suas senhas.</li>
          <li>Se fez um Pix, peça ao banco o MED (Mecanismo Especial de Devolução) o quanto antes.</li>
          <li>Registre um boletim de ocorrência (muitos estados têm delegacia online).</li>
          <li>
            <Link to="/denunciar" className="link">
              Denuncie o número aqui
            </Link>{' '}
            para alertar outras pessoas.
          </li>
        </ol>
      </section>
    </div>
  );
}
