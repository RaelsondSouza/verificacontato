import { Link } from 'react-router-dom';
import { PageTitle, SpoofingNotice } from '../components/ui';
import { AI_DISCLAIMER } from '../../../shared/constants';

export function AboutPage() {
  return (
    <div className="container-page space-y-6 text-lg">
      <PageTitle title="Sobre e limites do serviço">Sobre o VerificaContato</PageTitle>
      <p>
        O VerificaContato é uma plataforma gratuita de prevenção contra golpes telefônicos. Ela ajuda você a saber se um número
        está publicado como contato oficial de uma instituição e se outras pessoas relataram tentativas de golpe com ele.
      </p>
      <h2 className="text-2xl font-bold text-brand-900">De onde vêm as informações</h2>
      <ul className="ml-6 list-disc space-y-2">
        <li>
          <strong>Contatos oficiais:</strong> números publicados pelas próprias instituições em seus sites oficiais. Cada número
          tem o endereço da fonte e a data em que foi conferido. Não cadastramos números sem comprovação.
        </li>
        <li>
          <strong>Relatos da comunidade:</strong> enviados por usuários, sem confirmação, até serem analisados pela moderação.
          Relato não é prova.
        </li>
        <li>
          <strong>Alertas analisados:</strong> casos revisados por um moderador, com justificativa e data.
        </li>
      </ul>
      <h2 className="text-2xl font-bold text-brand-900">Limites importantes</h2>
      <SpoofingNotice />
      <ul className="ml-6 list-disc space-y-2">
        <li>A lista de contatos oficiais não é completa. Um número não encontrado não é, necessariamente, golpe.</li>
        <li>Instituições podem mudar seus números. Sempre confira no site ou aplicativo oficial.</li>
        <li>{AI_DISCLAIMER}</li>
        <li>O VerificaContato não tem ligação com bancos, empresas ou órgãos públicos citados.</li>
      </ul>
      <p>
        Encontrou um erro?{' '}
        <Link to="/contestar" className="link">
          Peça uma correção
        </Link>
        . O código do projeto é aberto e está no GitHub.
      </p>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container-page space-y-6 text-lg">
      <PageTitle title="Política de privacidade">Política de privacidade</PageTitle>
      <p>
        Seguimos a Lei Geral de Proteção de Dados (LGPD — Lei 13.709/2018) e o princípio de coletar o mínimo possível.
      </p>
      <h2 className="text-2xl font-bold text-brand-900">O que NÃO coletamos</h2>
      <ul className="ml-6 list-disc space-y-2">
        <li>Não pedimos CPF, endereço, senhas, dados bancários ou documentos.</li>
        <li>Não exigimos cadastro.</li>
        <li>
          <strong>Não guardamos os números que você consulta.</strong>
        </li>
        <li>Não usamos cookies de propaganda nem rastreadores.</li>
      </ul>
      <h2 className="text-2xl font-bold text-brand-900">O que guardamos e por quê</h2>
      <ul className="ml-6 list-disc space-y-2">
        <li>
          <strong>Denúncias:</strong> o número denunciado, o tipo de golpe, o canal, a data aproximada e a descrição opcional.
          Removemos automaticamente da descrição dados como CPF, e-mails, números de cartão e links. As descrições não são
          publicadas.
        </li>
        <li>
          <strong>Proteção contra abusos:</strong> guardamos uma versão cifrada e irreversível (hash) do endereço de internet (IP)
          por até 30 dias, apenas para limitar envios repetidos e automatizados. Depois desse prazo, ela é apagada.
        </li>
        <li>
          <strong>Assistente virtual:</strong> as perguntas são enviadas ao serviço Google Gemini para gerar a resposta, depois de
          removermos dados pessoais que reconhecemos. Não guardamos as conversas. Respostas para perguntas iniciais genéricas
          podem ser guardadas por até 7 dias, sem identificar quem perguntou, para economizar recursos.
        </li>
        <li>
          <strong>Pedidos de correção:</strong> o número, sua mensagem e, se você quiser, um e-mail para resposta.
        </li>
      </ul>
      <h2 className="text-2xl font-bold text-brand-900">Seus direitos</h2>
      <p>
        Você pode pedir correção ou remoção de informações sobre um número pela página{' '}
        <Link to="/contestar" className="link">
          Pedir correção ou contestar
        </Link>
        . Toda decisão da moderação fica registrada com justificativa.
      </p>
      <h2 className="text-2xl font-bold text-brand-900">Retenção</h2>
      <ul className="ml-6 list-disc space-y-2">
        <li>Hash do IP: até 30 dias.</li>
        <li>Respostas em cache do assistente: até 7 dias.</li>
        <li>Denúncias: enquanto forem úteis para prevenção; podem ser arquivadas ou removidas pela moderação ou a pedido.</li>
      </ul>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="container-page space-y-6">
      <PageTitle title="Página não encontrada">Página não encontrada</PageTitle>
      <p className="text-xl">O endereço digitado não existe.</p>
      <Link to="/" className="btn-primary">
        Ir para a página inicial
      </Link>
    </div>
  );
}
