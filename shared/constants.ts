export const REPORT_CATEGORIES = {
  falso_funcionario_banco: 'Falso funcionário de banco',
  solicitacao_senha: 'Pediu minha senha',
  solicitacao_codigo: 'Pediu código recebido por SMS ou aplicativo',
  falso_atendimento: 'Falso atendimento de empresa',
  pix_transferencia: 'Pediu transferência ou Pix',
  falso_suporte_tecnico: 'Falso suporte técnico',
  golpe_compras: 'Golpe relacionado a compras',
  falsa_central: 'Falsa central telefônica',
  outros: 'Outro tipo de golpe',
} as const;
export type ReportCategory = keyof typeof REPORT_CATEGORIES;

export const CONTACT_CHANNELS = {
  ligacao: 'Ligação',
  whatsapp: 'WhatsApp',
  sms: 'SMS (mensagem de texto)',
  outro: 'Outro',
} as const;
export type ContactChannel = keyof typeof CONTACT_CHANNELS;

export const MODERATION_STATUS = {
  recebida: 'Recebida',
  em_analise: 'Em análise',
  analisada: 'Analisada',
  rejeitada: 'Rejeitada',
  arquivada: 'Arquivada',
} as const;
export type ModerationStatus = keyof typeof MODERATION_STATUS;

/** Status cujos relatos contam na consulta pública. */
export const PUBLIC_REPORT_STATUSES: ModerationStatus[] = ['recebida', 'em_analise', 'analisada'];

export const OFFICIAL_PHONE_STATUS = {
  verificado: 'Verificado',
  pendente: 'Pendente de verificação',
  desatualizado: 'Desatualizado',
  removido: 'Removido',
} as const;
export type OfficialPhoneStatus = keyof typeof OFFICIAL_PHONE_STATUS;

export const CONTESTATION_STATUS = {
  recebida: 'Recebida',
  em_analise: 'Em análise',
  procedente: 'Procedente (corrigido)',
  improcedente: 'Improcedente',
} as const;
export type ContestationStatus = keyof typeof CONTESTATION_STATUS;

export const ALERT_STATUS = {
  ativo: 'Ativo',
  encerrado: 'Encerrado',
} as const;
export type AlertStatus = keyof typeof ALERT_STATUS;

export const INSTITUTION_CATEGORIES = {
  banco: 'Banco',
  governo: 'Órgão público',
  operadora: 'Operadora de telefonia',
  servicos: 'Serviços e comércio',
  outro: 'Outro',
} as const;
export type InstitutionCategory = keyof typeof INSTITUTION_CATEGORIES;

export const SPOOFING_NOTICE =
  'A confirmação deste número em uma fonte oficial não garante a autenticidade de quem entrou em contato. Em caso de dúvida, encerre a comunicação e procure a instituição por um canal oficial independente.';

export const AI_DISCLAIMER =
  'A Ajuda VerificaContato usa inteligência artificial e pode cometer erros. As respostas não substituem a confirmação pelos canais oficiais da instituição.';
