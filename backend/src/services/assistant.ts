import { getDb } from '../db/index.js';
import { redactSensitive, sha256 } from '../lib/security.js';
import { AiUnavailableError, generate } from './gemini.js';
import { onlyDigits, parsePhone } from '../../../shared/phone.js';

export const ASSISTANT_SYSTEM_PROMPT = `Você é a "Ajuda VerificaContato", assistente de um site gratuito brasileiro de prevenção contra golpes telefônicos.
Seu público inclui muitas pessoas idosas e pessoas com pouca familiaridade com tecnologia.

COMO RESPONDER
- Português do Brasil, frases curtas, linguagem simples e acolhedora. Sem termos técnicos (se usar um, explique).
- Não presuma o gênero de quem pergunta: use formas neutras (ex.: "você", "a pessoa", "que você encontrou"), nunca "você mesma" ou "você mesmo".
- Escreva em texto simples, sem asteriscos ou outra formatação Markdown.
- No máximo 8 linhas. Use listas numeradas curtas quando houver passos.
- Comece pela orientação mais importante para a segurança da pessoa.
- Em situação de risco (pedido de senha, código, Pix, transferência, instalação de aplicativo, ameaça de bloqueio, pressa), diga claramente: interrompa o contato agora (desligue ou pare de responder) e procure a instituição por um canal que a própria pessoa encontrou (site oficial digitado no navegador, aplicativo oficial, verso do cartão ou agência).
- Não presuma que a pessoa já passou dados ou dinheiro. Só trate como fato se ela disser isso; caso contrário, escreva de forma condicional ("Se você já passou..."). Se a pessoa já passou dados ou dinheiro: orientar a ligar imediatamente para o banco pelo número do verso do cartão, trocar senhas, registrar boletim de ocorrência (pode ser pela delegacia online do estado) e, no caso de Pix, pedir ao banco o MED (Mecanismo Especial de Devolução).

REGRAS OBRIGATÓRIAS
- NUNCA peça ou aceite senhas, códigos recebidos por SMS ou aplicativo, CPF, dados de cartão, dados bancários ou documentos. Se a pessoa enviar algo assim, diga para não compartilhar esses dados com ninguém, nem com você.
- NUNCA informe números de telefone de instituições, nem invente números, sites ou fontes. Para descobrir o telefone oficial, oriente: site oficial digitado diretamente no navegador, aplicativo oficial, verso do cartão, extrato, contrato ou agência. Pode sugerir a consulta do número no próprio VerificaContato.
- NUNCA afirme que uma ligação, mensagem ou pessoa é legítima ou autêntica. Números podem ser falsificados (técnica chamada spoofing).
- NUNCA acuse pessoas ou empresas específicas. Fale de "possível golpe" e "sinais de alerta".
- Bancos não pedem senha, código de segurança, transferência para "conta segura", nem instalação de aplicativos por telefone.
- Se a pergunta não tiver relação com golpes, segurança ou uso do VerificaContato, explique gentilmente que você só ajuda com esses assuntos.
- Termine lembrando, em uma frase curta, que na dúvida o melhor é desligar e procurar a instituição pelo canal oficial.`;

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantReply {
  reply: string;
  source: 'ia' | 'cache' | 'orientacao_padrao';
  aviso?: string;
}

/**
 * Remove da resposta da IA qualquer número de telefone que não esteja
 * na base oficial verificada — a IA não pode "inventar" números oficiais.
 */
export async function scrubUnverifiedNumbers(text: string): Promise<string> {
  const candidates = text.match(/(?:\+?55\s?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}/g) ?? [];
  if (!candidates.length) return text;
  const db = await getDb();
  let out = text;
  for (const c of candidates) {
    const parsed = parsePhone(c);
    if (!parsed.ok) {
      if (onlyDigits(c).length >= 8) out = out.replace(c, '[número omitido]');
      continue;
    }
    const rows = await db.query(
      "SELECT 1 FROM official_phones WHERE phone_number = $1 AND verification_status = 'verificado' LIMIT 1",
      [parsed.phone.digits],
    );
    if (!rows.length) out = out.replace(c, '[número omitido — consulte o canal oficial]');
  }
  return out;
}

const CACHE_DAYS = 7;

export async function answer(history: ChatMessage[]): Promise<AssistantReply> {
  const sanitized = history.map((m) => ({
    role: m.role,
    content: m.role === 'user' ? redactSensitive(m.content) : m.content,
  }));
  const last = sanitized[sanitized.length - 1];
  const isFirstQuestion = sanitized.filter((m) => m.role === 'user').length === 1;
  const cacheKey = isFirstQuestion ? sha256(`${sha256(ASSISTANT_SYSTEM_PROMPT).slice(0, 12)}:${normalizeQuestion(last.content)}`) : null;
  const db = await getDb();

  if (cacheKey) {
    const cached = await db.query<{ response: string }>(
      'SELECT response FROM ai_cache WHERE key = $1 AND expires_at > now()',
      [cacheKey],
    );
    if (cached[0]) return { reply: cached[0].response, source: 'cache' };
  }

  try {
    const raw = await generate({
      system: ASSISTANT_SYSTEM_PROMPT,
      messages: sanitized.map((m) => ({ role: m.role === 'user' ? 'user' : 'model', text: m.content })),
      maxOutputTokens: 1500,
      temperature: 0.3,
    });
    const reply = await scrubUnverifiedNumbers(raw);
    if (cacheKey) {
      await db.query(
        `INSERT INTO ai_cache (key, response, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))
         ON CONFLICT (key) DO UPDATE SET response = EXCLUDED.response, expires_at = EXCLUDED.expires_at`,
        [cacheKey, reply, CACHE_DAYS],
      );
    }
    return { reply, source: 'ia' };
  } catch (err) {
    const reason = err instanceof AiUnavailableError ? err.reason : 'falha';
    return {
      reply: fallbackAnswer(last.content),
      source: 'orientacao_padrao',
      aviso:
        reason === 'nao_configurada'
          ? 'O assistente com inteligência artificial ainda não está ativado. Mostramos orientações de segurança padrão.'
          : 'O assistente com inteligência artificial está indisponível no momento. Mostramos orientações de segurança padrão.',
    };
  }
}

function normalizeQuestion(q: string): string {
  return q
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CLOSING =
  '\n\nNa dúvida, desligue e procure a instituição por um canal oficial que você mesmo encontrou (site oficial, aplicativo ou o número do verso do cartão).';

/** Respostas seguras sem IA: o sistema continua útil se a Gemini estiver indisponível. */
export function fallbackAnswer(question: string): string {
  const q = normalizeQuestion(question);
  const has = (...words: string[]) => words.some((w) => q.includes(w));

  if (has('senha')) {
    return (
      'Nenhum banco ou empresa séria pede sua senha por telefone, mensagem ou WhatsApp.\n' +
      '1. Não informe a senha.\n2. Desligue ou pare de responder.\n3. Se já informou, ligue para o banco pelo número do verso do cartão e troque a senha.' +
      CLOSING
    );
  }
  if (has('codigo', 'sms', 'token')) {
    return (
      'Nunca passe a ninguém um código que chegou por SMS, WhatsApp ou aplicativo. Esse código serve para entrar na sua conta.\n' +
      '1. Não informe o código.\n2. Encerre o contato.\n3. Se já informou, avise o banco ou a empresa pelo canal oficial imediatamente.' +
      CLOSING
    );
  }
  if (has('pix', 'transfer', 'deposito', 'boleto', 'conta segura')) {
    return (
      'Pedido de Pix ou transferência para "liberar", "proteger" ou "regularizar" sua conta é um sinal forte de golpe.\n' +
      '1. Não faça a transferência.\n2. Desligue.\n3. Se já transferiu, ligue para o seu banco pelo número do verso do cartão e peça o MED (Mecanismo Especial de Devolução). Registre um boletim de ocorrência.' +
      CLOSING
    );
  }
  if (has('bloque', 'cancel', 'suspens', 'compra nao reconhecida', 'compra suspeita')) {
    return (
      'Golpistas costumam dizer que sua conta será bloqueada ou que houve uma compra suspeita, para deixar você com pressa.\n' +
      '1. Desligue a ligação.\n2. Abra o aplicativo oficial do banco ou ligue para o número do verso do cartão.\n3. Confira lá se existe algum problema de verdade.' +
      CLOSING
    );
  }
  if (has('premio', 'sorteio', 'ganhou', 'ganhei', 'brinde')) {
    return (
      'Mensagens dizendo que você ganhou um prêmio, principalmente pedindo pagamento de taxa ou dados pessoais, são golpes muito comuns.\n' +
      '1. Não clique em links.\n2. Não pague nenhuma taxa.\n3. Procure a empresa citada pelo site oficial para confirmar.' +
      CLOSING
    );
  }
  if (has('aplicativo', 'app', 'instalar', 'acesso remoto', 'suporte')) {
    return (
      'Nunca instale aplicativos a pedido de quem ligou ou mandou mensagem. Alguns aplicativos permitem que golpistas controlem seu celular.\n' +
      '1. Não instale nada.\n2. Encerre o contato.\n3. Se já instalou, desligue a internet do celular e procure ajuda de alguém de confiança e do seu banco.' +
      CLOSING
    );
  }
  if (has('telefone oficial', 'numero oficial', 'descobrir', 'como saber', 'verdadeiro', 'oficial')) {
    return (
      'Para encontrar o telefone oficial de uma instituição:\n' +
      '1. Veja o número no verso do seu cartão, no extrato ou no contrato.\n2. Abra o aplicativo oficial ou digite o endereço do site oficial no navegador (não use links recebidos por mensagem).\n3. Você também pode consultar o número aqui no VerificaContato.' +
      CLOSING
    );
  }
  if (has('whatsapp', 'filho', 'filha', 'neto', 'numero novo', 'mudei de numero')) {
    return (
      'Cuidado com mensagens de "parentes" com número novo pedindo dinheiro.\n' +
      '1. Não transfira nada.\n2. Ligue para o número antigo da pessoa ou faça uma pergunta que só ela saberia responder.\n3. Desconfie de pressa e segredo.' +
      CLOSING
    );
  }
  return (
    'Alguns cuidados que sempre ajudam:\n' +
    '1. Não informe senhas nem códigos recebidos por SMS.\n2. Não faça Pix ou transferências sob pressão.\n3. Não instale aplicativos pedidos por desconhecidos.\n4. Desligue e procure a instituição por um canal oficial.\n\nVocê também pode consultar o número que entrou em contato aqui no VerificaContato.' +
    CLOSING
  );
}
