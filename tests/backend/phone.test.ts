import { describe, expect, it } from 'vitest';
import { maskForPublic, maskPhoneInput, parsePhone } from '../../shared/phone';

describe('parsePhone — normalização e validação', () => {
  it.each([
    ['(11) 98765-4321', '11987654321', 'celular'],
    ['11987654321', '11987654321', 'celular'],
    ['+55 11 98765-4321', '11987654321', 'celular'],
    ['5511987654321', '11987654321', 'celular'],
    ['0 21 11 98765-4321', '11987654321', 'celular'], // com código de operadora
    ['011 98765-4321', '11987654321', 'celular'], // zero de longa distância
    ['(61) 3333-4444', '6133334444', 'fixo'],
    ['0800 591 2117', '08005912117', 'nao_geografico'],
    ['0800-729-0001', '08007290001', 'nao_geografico'],
    ['4020 0185', '40200185', 'servico_capitais'],
    ['4004-0001', '40040001', 'servico_capitais'],
    ['3003 4070', '30034070', 'servico_capitais'],
  ])('%s → %s (%s)', (input, digits, kind) => {
    const r = parsePhone(input);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.phone.digits).toBe(digits);
      expect(r.phone.kind).toBe(kind);
    }
  });

  it.each([
    ['', 'vazio'],
    ['   ', 'vazio'],
    ['98765-4321', 'sem_ddd'],
    ['3333-4444', 'sem_ddd'],
    ['1198765', 'curto'],
    ['119876543210', 'longo'],
    ['(10) 98765-4321', 'ddd_invalido'],
    ['(20) 3333-4444', 'ddd_invalido'],
    ['(11) 8765-4321', 'celular_sem_nove'],
    ['(11) 18765-4321', 'formato_invalido'],
    ['4004-00', 'curto'],
    ['0800 59', 'curto'],
    ['abc', 'vazio'],
  ])('rejeita %s (%s)', (input, error) => {
    const r = parsePhone(input);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe(error);
  });

  it('formata os tipos corretamente', () => {
    const f = (s: string) => {
      const r = parsePhone(s);
      return r.ok ? r.phone.formatted : null;
    };
    expect(f('11987654321')).toBe('(11) 98765-4321');
    expect(f('6133334444')).toBe('(61) 3333-4444');
    expect(f('08005912117')).toBe('0800 591 2117');
    expect(f('40200185')).toBe('4020-0185');
  });
});

describe('maskPhoneInput — máscara durante a digitação', () => {
  it.each([
    ['1', '(1'],
    ['11', '(11'],
    ['119', '(11) 9'],
    ['1133334444', '(11) 3333-4444'],
    ['11987654321', '(11) 98765-4321'],
    ['119876543219999', '(11) 98765-4321'],
    ['0800', '0800'],
    ['08005912117', '0800 591 2117'],
    ['4004', '4004'],
    ['40040001', '4004-0001'],
    ['', ''],
  ])('%s → %s', (input, expected) => {
    expect(maskPhoneInput(input)).toBe(expected);
  });
});

describe('maskForPublic — privacidade na lista pública', () => {
  it('oculta parte de celulares e fixos', () => {
    expect(maskForPublic('11987654321', 'celular')).toBe('(11) 9****-4321');
    expect(maskForPublic('6133334444', 'fixo')).toBe('(61) ****-4444');
  });
  it('mostra números corporativos completos', () => {
    expect(maskForPublic('08005912117', 'nao_geografico')).toBe('0800 591 2117');
  });
});

describe('base de telefones oficiais (003_seed_official_phones.sql)', () => {
  it('todos os números são válidos e todas as fontes são https', async () => {
    const fs = await import('node:fs');
    const sql = fs.readFileSync('database/migrations/003_seed_official_phones.sql', 'utf8');
    const rows = [...sql.matchAll(/SELECT id, '(\d+)', '[^']*', (?:NULL|'[^']*'), '([^']+)'/g)];
    expect(rows.length).toBeGreaterThan(100);
    for (const [, digits, url] of rows) {
      const r = parsePhone(digits);
      expect(r.ok, digits).toBe(true);
      if (r.ok) expect(r.phone.digits).toBe(digits);
      expect(url.startsWith('https://')).toBe(true);
    }
  });
});
