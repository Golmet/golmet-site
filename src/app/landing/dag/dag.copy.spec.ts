import { COPY } from '../../shared/copy/copy';
import { CANONICAL_NODES, HISTORY_NODES } from './dag.model';

// CR-007 / RN-001-6 — completude da copy do DAG: PT-BR é a FONTE (RN-013),
// EN derivado e revisado (RN-011). Falta de tradução EN derruba este teste.

function flatten(value: unknown, path = ''): Record<string, string> {
  if (typeof value === 'string') return { [path]: value };
  const out: Record<string, string> = {};
  if (Array.isArray(value)) {
    value.forEach((v, i) => Object.assign(out, flatten(v, path ? `${path}.${i}` : String(i))));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value))
      Object.assign(out, flatten(v, path ? `${path}.${k}` : k));
  }
  return out;
}

// Identificadores técnicos (arquivos, comandos, marca, código) idênticos nos
// dois idiomas por natureza — a única exceção ao "EN difere do PT".
const SAME_BY_NATURE = [
  /^core$/,
  /^rings\.0\.title$/,
  /^nodes\.(ch|rq|cr|an|dc|dl|mc|gt|ix|tr)\.label$/,
  /^history\.(0|1|2|3|5|6)\.source$/,
  /^history\.3\.snippet$/,
];

describe('DAG — copy bilíngue (RN-001-6, RN-011, RN-013)', () => {
  const pt = flatten(COPY['pt-BR'].landing.dag);
  const en = flatten(COPY.en.landing.dag);

  it('EN tem exatamente as mesmas chaves do PT-BR (fonte)', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(pt).sort());
  });

  it('nenhuma string vazia em nenhum idioma', () => {
    for (const [k, v] of Object.entries(pt))
      expect(v.trim().length, `pt-BR ${k}`).toBeGreaterThan(0);
    for (const [k, v] of Object.entries(en)) expect(v.trim().length, `en ${k}`).toBeGreaterThan(0);
  });

  it('todo texto traduzível do EN difere do PT-BR (traduzido de fato)', () => {
    for (const [k, v] of Object.entries(en)) {
      if (SAME_BY_NATURE.some((re) => re.test(k))) continue;
      expect(v, `EN ${k} igual ao PT-BR — falta tradução`).not.toBe(pt[k]);
    }
  });

  it('todo nó canônico tem rótulo e descrição; capítulos 6; estações 7', () => {
    for (const locale of ['pt-BR', 'en'] as const) {
      const dag = COPY[locale].landing.dag;
      for (const n of CANONICAL_NODES) {
        expect(dag.nodes[n.id]?.label, `${locale} ${n.id}.label`).toBeTruthy();
        expect(dag.nodes[n.id]?.desc, `${locale} ${n.id}.desc`).toBeTruthy();
      }
      expect(Object.keys(dag.nodes).length).toBe(CANONICAL_NODES.length);
      expect(dag.chapters.length).toBe(6);
      expect(dag.history.length).toBe(HISTORY_NODES.length);
      expect(dag.rings.length).toBe(3);
    }
  });

  it('exemplos do DAG usam arquivo e hash DISTINTOS da cena de gm-tech (ADR-016)', () => {
    const tech = COPY['pt-BR'].landing.tech.evidence;
    const techHashes = [...(tech.line + tech.drift).matchAll(/@([0-9a-f]{6})/g)].map((m) => m[1]);
    const techFile = /([\w-]+\.ts):\d+/.exec(tech.line)?.[1];
    expect(techHashes.length).toBeGreaterThan(0);
    expect(techFile).toBe('pedido.ts');
    for (const locale of ['pt-BR', 'en'] as const) {
      const text = Object.values(flatten(COPY[locale].landing.dag)).join('\n');
      for (const h of techHashes) expect(text).not.toContain(h);
      expect(text).not.toContain(techFile as string);
      // o exemplo próprio existe e é consistente entre estações
      expect(text).toContain('reembolso.ts:87 @c41d7e');
    }
  });

  it('sem prova social e sem dado real de cliente (RN-006)', () => {
    const banned =
      /estrelas?|\bstars?\b|depoimento|testimonial|\bcases\b|\bcase study|clientes? (usa|confia)|customers? (use|trust)|downloads/i;
    for (const locale of ['pt-BR', 'en'] as const) {
      for (const [k, v] of Object.entries(flatten(COPY[locale].landing.dag))) {
        expect(banned.test(v), `${locale} ${k}: "${v}"`).toBe(false);
      }
    }
    expect(COPY['pt-BR'].landing.dag.note).toMatch(/ilustrativ/i);
    expect(COPY.en.landing.dag.note).toMatch(/illustrative/i);
  });
});

// RN-014 — contraste AA das cores da marca usadas no DAG (mesmos hex do dag.scss).
describe('DAG — contraste AA (RN-014)', () => {
  const lum = (hex: string): number => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const lin = c.map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  };
  const ratio = (a: string, b: string): number => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  const TEXT: [string, string, string][] = [
    ['rótulo do nó (muted) sobre surface', '#b3b9c0', '#23272c'],
    ['nó aceso (ouro) sobre fundo ouro escuro', '#e8b44a', '#3a3020'],
    ['nó bloqueado/descendente (brasa clara) sobre fundo brasa', '#ff9a6b', '#3a2520'],
    ['texto principal sobre surface', '#e9e6df', '#23272c'],
    ['legenda (texto) sobre obsidiana', '#e9e6df', '#1a1d21'],
    ['ouro sobre obsidiana (número do capítulo)', '#e8b44a', '#1a1d21'],
    ['snippet sobre bloco de código', '#e9e6df', '#1e2227'],
    ['muted sobre obsidiana (subtítulos das camadas)', '#b3b9c0', '#1a1d21'],
    ['brasa clara sobre obsidiana (Metodologia)', '#ff9a6b', '#1a1d21'],
  ];
  for (const [name, fg, bg] of TEXT) {
    it(`texto ≥ 4.5:1 — ${name}`, () => {
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('controles e bordas ≥ 3:1 (WCAG 1.4.11)', () => {
    expect(ratio('#6b727c', '#1a1d21')).toBeGreaterThanOrEqual(3);
    expect(ratio('#6b727c', '#23272c')).toBeGreaterThanOrEqual(3);
  });
});
