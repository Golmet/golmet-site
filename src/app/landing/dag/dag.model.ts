// CR-007 / RN-001-6/7 — modelo do DAG de artefatos: dados estruturais do grafo
// (sem texto — todo texto vive em shared/copy/copy.ts, RN-011/RN-013), cones de
// rastreabilidade, física leve e geometria das arestas. Funções PURAS, sem DOM
// nem window — o módulo roda igual no SSR/SSG e nos testes.
//
// Origem: protótipo "DAG de artefatos entre as camadas (v3 grafo interativo)",
// reescrito em TypeScript tipado (sem D3/Cytoscape — CR-007 restrição 4).

export type DagKind = 'file' | 'code' | 'step';

/** Ids do grafo canônico — as chaves de `COPY[locale].landing.dag.nodes`. */
export type DagNodeId =
  'ch' | 'rq' | 'cr' | 'an' | 'dc' | 'dl' | 'cd' | 'ev' | 'mc' | 'gt' | 'ix' | 'tr' | 'pk';

/** Pesos de gravidade [CLI, Workflow, Metodologia], somando 1. */
export type DagGravity = readonly [number, number, number];

export interface DagNodeSpec {
  readonly id: DagNodeId;
  /** ancoradouro semântico (coordenadas do viewBox 900×820) */
  readonly x: number;
  readonly y: number;
  readonly kind: DagKind;
  /** atraso (s) do acendimento na construção acumulativa */
  readonly delay: number;
  /** janela [início, fim] (s) em que o nó fica "bloqueado" na cena de arbitragem */
  readonly block?: readonly [number, number];
  readonly gravity: DagGravity;
}

export interface DagEdgeSpec {
  readonly from: string;
  readonly to: string;
  /** pulso rejeitado pelo validate (aresta "x" da cena de arbitragem) */
  readonly reject?: boolean;
}

export const VIEW_W = 900;
export const VIEW_H = 820;
export const SUNS: readonly { readonly x: number; readonly y: number }[] = [
  { x: 310, y: 300 },
  { x: 590, y: 300 },
  { x: 450, y: 540 },
];

export const CANONICAL_NODES: readonly DagNodeSpec[] = [
  { id: 'ch', x: 600, y: 300, kind: 'file', delay: 0.2, gravity: [0.45, 0.45, 0.1] },
  { id: 'rq', x: 650, y: 530, kind: 'file', delay: 1.6, gravity: [0.45, 0.45, 0.1] },
  { id: 'cr', x: 780, y: 700, kind: 'file', delay: 3, gravity: [0.4, 0.5, 0.1] },
  { id: 'an', x: 400, y: 430, kind: 'file', delay: 4.2, gravity: [0.55, 0.3, 0.15] },
  { id: 'dc', x: 270, y: 650, kind: 'file', delay: 5.2, gravity: [0.1, 0.3, 0.6] },
  { id: 'dl', x: 620, y: 620, kind: 'file', delay: 6.2, gravity: [0.1, 0.5, 0.4] },
  { id: 'cd', x: 740, y: 300, kind: 'code', delay: 7.6, gravity: [0.3, 0.6, 0.1] },
  { id: 'ev', x: 400, y: 480, kind: 'file', delay: 8.6, gravity: [0.45, 0.25, 0.3] },
  { id: 'mc', x: 500, y: 190, kind: 'step', delay: 9.4, gravity: [0.4, 0.6, 0] },
  {
    id: 'gt',
    x: 280,
    y: 230,
    kind: 'step',
    delay: 12.2,
    block: [11.2, 12.2],
    gravity: [0.75, 0.15, 0.1],
  },
  { id: 'ix', x: 150, y: 500, kind: 'file', delay: 13.4, gravity: [0.7, 0.1, 0.2] },
  { id: 'tr', x: 430, y: 315, kind: 'file', delay: 15, gravity: [0.3, 0.3, 0.4] },
  { id: 'pk', x: 450, y: 740, kind: 'file', delay: 16, gravity: [0.1, 0.2, 0.7] },
];

export const CANONICAL_EDGES: readonly DagEdgeSpec[] = [
  { from: 'ch', to: 'rq' },
  { from: 'rq', to: 'an' },
  { from: 'rq', to: 'cr' },
  { from: 'an', to: 'dl' },
  { from: 'an', to: 'dc' },
  { from: 'dl', to: 'cd' },
  { from: 'dl', to: 'ev' },
  { from: 'cd', to: 'mc' },
  { from: 'mc', to: 'gt', reject: true },
  { from: 'ev', to: 'gt' },
  { from: 'gt', to: 'ix' },
  { from: 'ix', to: 'tr' },
  { from: 'dc', to: 'pk' },
  { from: 'cr', to: 'pk' },
];

/** Início (s) de cada capítulo; o último é o grafo completo (= CORE_AT). */
export const CHAPTER_STARTS: readonly number[] = [0, 4.2, 7.6, 11, 15, 17.2];

/** Estações do modo "Siga uma regra" (texto em copy.dag.history, mesma ordem). */
export const HISTORY_NODES: readonly DagNodeId[] = ['rq', 'an', 'dl', 'cd', 'ev', 'gt', 'tr'];

/** Segundos por estação no modo "Siga uma regra". */
export const HISTORY_STEP_SECONDS = 3.5;

/**
 * Entrada tipada do grafo — o ÚNICO ponto de injeção de dados externos
 * (decisão B do hook GOLMET_DAG: sem `window.GOLMET_DAG` em produção; testes
 * e futuros módulos passam o grafo por `input()`).
 */
export interface DagGraphInput {
  readonly nodes: readonly {
    readonly id: string;
    readonly label: string;
    readonly desc?: string;
    readonly x?: number;
    readonly y?: number;
    readonly kind?: DagKind;
  }[];
  readonly edges: readonly (readonly [string, string])[];
}

/** Nó normalizado, com rótulo/descrição já resolvidos pelo locale. */
export interface DagNode {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  readonly kind: DagKind;
  readonly ax: number;
  readonly ay: number;
  readonly w: number;
  readonly delay: number;
  readonly block?: readonly [number, number];
  readonly gravity: DagGravity;
  /** índice do sol dominante (0 CLI, 1 Workflow, 2 Metodologia) */
  readonly sun: number;
}

export interface DagTimeline {
  /** duração total do ciclo (inclui a pausa final) */
  readonly total: number;
  /** a partir daqui tudo esmaece e o ciclo recomeça */
  readonly reset: number;
  /** o grafo completo e a marca acendem */
  readonly coreAt: number;
}

export interface DagModel {
  readonly nodes: readonly DagNode[];
  readonly edges: readonly DagEdgeSpec[];
  readonly timeline: DagTimeline;
  /** modo "dados reais" (grafo injetado): sem arbitragem canônica nem capítulos */
  readonly injected: boolean;
}

export function nodeWidth(label: string): number {
  return label.length * 6.7 + 22;
}

export function timelineFor(maxDelay: number): DagTimeline {
  const coreAt = maxDelay + 1.2;
  const reset = coreAt + 2.8;
  return { total: reset + 0.5, reset, coreAt };
}

function dominantSun(g: DagGravity): number {
  return g.indexOf(Math.max(...g));
}

/** Grafo canônico com rótulos/descrições do locale. */
export function buildCanonicalModel(
  texts: Readonly<Record<string, { readonly label: string; readonly desc: string }>>,
): DagModel {
  const nodes = CANONICAL_NODES.map((n): DagNode => {
    const t = texts[n.id];
    const label = t?.label ?? n.id;
    return {
      id: n.id,
      label,
      desc: t?.desc ?? label,
      kind: n.kind,
      ax: n.x,
      ay: n.y,
      w: nodeWidth(label),
      delay: n.delay,
      block: n.block,
      gravity: n.gravity,
      sun: dominantSun(n.gravity),
    };
  });
  return { nodes, edges: CANONICAL_EDGES, timeline: timelineFor(16), injected: false };
}

/** Grafo injetado: nós sem coordenada nascem em círculo ao centro. */
export function buildInjectedModel(graph: DagGraphInput): DagModel {
  const count = graph.nodes.length;
  const nodes = graph.nodes.map((n, i): DagNode => {
    const angle = (i / Math.max(count, 1)) * 2 * Math.PI;
    const gravity: DagGravity = [0.34, 0.33, 0.33];
    return {
      id: n.id,
      label: n.label,
      desc: n.desc ?? n.label,
      kind: n.kind ?? 'file',
      ax: n.x ?? 450 + Math.cos(angle) * 230,
      ay: n.y ?? 410 + Math.sin(angle) * 230,
      w: nodeWidth(n.label),
      delay: 0.2 + i * 1.15,
      gravity,
      sun: 0,
    };
  });
  const maxDelay = nodes.reduce((m, n) => Math.max(m, n.delay), 0);
  const known = new Set(nodes.map((n) => n.id));
  const edges = graph.edges
    .filter(([from, to]) => known.has(from) && known.has(to))
    .map(([from, to]): DagEdgeSpec => ({ from, to }));
  return { nodes, edges, timeline: timelineFor(maxDelay), injected: true };
}

// ── Rastreabilidade: ancestrais e descendentes ───────────────────

function reach(id: string, edges: readonly DagEdgeSpec[], dir: 'up' | 'down'): Set<string> {
  const seen = new Set<string>();
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop() as string;
    for (const e of edges) {
      const [here, next] = dir === 'up' ? [e.to, e.from] : [e.from, e.to];
      if (here === cur && !seen.has(next)) {
        seen.add(next);
        stack.push(next);
      }
    }
  }
  seen.delete(id);
  return seen;
}

/** Tudo o que precisa existir ANTES do nó (cadeia a montante, transitiva). */
export function ancestorsOf(id: string, edges: readonly DagEdgeSpec[]): Set<string> {
  return reach(id, edges, 'up');
}

/** Tudo o que depende do nó DEPOIS (cadeia a jusante, transitiva). */
export function descendantsOf(id: string, edges: readonly DagEdgeSpec[]): Set<string> {
  return reach(id, edges, 'down');
}

// ── Física leve ──────────────────────────────────────────────────

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  readonly ax: number;
  readonly ay: number;
  readonly w: number;
}

const X_MIN = 70;
const X_MAX = 830;
const Y_MIN = 60;
const Y_MAX = 795;

function clampBody(b: Body): void {
  b.x = Math.max(X_MIN, Math.min(X_MAX, b.x));
  b.y = Math.max(Y_MIN, Math.min(Y_MAX, b.y));
}

export function createBodies(nodes: readonly DagNode[]): Map<string, Body> {
  const map = new Map<string, Body>();
  for (const n of nodes)
    map.set(n.id, { x: n.ax, y: n.ay, vx: 0, vy: 0, ax: n.ax, ay: n.ay, w: n.w });
  return map;
}

/**
 * Um passo da física: repulsão entre nós, mola ao ancoradouro (auto-cura),
 * corona dos sols, colisão AABB entre pílulas e distância mínima nas arestas.
 * Determinístico (sem random). O nó em `dragging` não é movido pela física.
 */
export function stepPhysics(
  nodes: readonly DagNode[],
  bodies: Map<string, Body>,
  edges: readonly DagEdgeSpec[],
  dragging: string | null = null,
): void {
  const list = nodes.map((n) => ({ id: n.id, b: bodies.get(n.id) as Body }));
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i].b;
      const b = list[j].b;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 90000 && d2 > 0.01) {
        const f = Math.min(2200 / d2, 4) / Math.sqrt(d2);
        a.vx += dx * f;
        a.vy += dy * f;
        b.vx -= dx * f;
        b.vy -= dy * f;
      }
    }
  }
  for (const { id, b } of list) {
    if (id === dragging) continue;
    b.vx += (b.ax - b.x) * 0.02;
    b.vy += (b.ay - b.y) * 0.02;
    for (const s of SUNS) {
      const dx = b.x - s.x;
      const dy = b.y - s.y;
      const d = Math.hypot(dx, dy) || 1e-9;
      if (d < 70) {
        const p = (70 - d) * 0.04;
        b.vx += (dx / d) * p;
        b.vy += (dy / d) * p;
      }
    }
    b.vx *= 0.82;
    b.vy *= 0.82;
    b.x += b.vx;
    b.y += b.vy;
    clampBody(b);
  }
  // colisão AABB: separa no eixo de menor penetração
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i].b;
      const b = list[j].b;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const ox = a.w / 2 + b.w / 2 + 28 - Math.abs(dx);
      const oy = 41 - Math.abs(dy);
      if (ox > 0 && oy > 0) {
        let sx = dx >= 0 ? -1 : 1;
        let sy = dy >= 0 ? -1 : 1;
        if (Math.abs(dx) < 0.5) sx = -1;
        if (Math.abs(dy) < 0.5) sy = -1;
        if (ox < oy) {
          const s = sx * (ox / 2 + 0.5);
          a.x += s;
          b.x -= s;
          a.vx += s * 0.35;
          b.vx -= s * 0.35;
        } else {
          const s = sy * (oy / 2 + 0.5);
          a.y += s;
          b.y -= s;
          a.vy += s * 0.35;
          b.vy -= s * 0.35;
        }
        clampBody(a);
        clampBody(b);
      }
    }
  }
  // distância mínima nas arestas: a seta precisa de comprimento
  for (const e of edges) {
    const a = bodies.get(e.from);
    const b = bodies.get(e.to);
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1e-9;
    const min = a.w / 2 + b.w / 2 + 55;
    if (d < min) {
      const s = (d - min) / d;
      a.x += (dx * s) / 2;
      a.y += (dy * s) / 2;
      b.x -= (dx * s) / 2;
      b.y -= (dy * s) / 2;
      a.vx += (dx / d) * 0.8;
      b.vx -= (dx / d) * 0.8;
      a.vy += (dy / d) * 0.8;
      b.vy -= (dy / d) * 0.8;
      clampBody(a);
      clampBody(b);
    }
  }
}

// ── Geometria das arestas ────────────────────────────────────────

export interface EdgeGeometry {
  readonly sx: number;
  readonly sy: number;
  readonly cx: number;
  readonly cy: number;
  readonly ex: number;
  readonly ey: number;
  /** atributo `d` do path (quadrática) */
  readonly d: string;
}

export function edgeGeometry(p: Body, q: Body): EdgeGeometry {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const cut = (m: Body): number =>
    Math.min((m.w / 2 + 4) / Math.abs(dx || 1e-9), 18 / Math.abs(dy || 1e-9));
  const a = cut(p);
  const b = cut(q);
  const sx = p.x + dx * a;
  const sy = p.y + dy * a;
  const ex = q.x - dx * b;
  const ey = q.y - dy * b;
  const cx = (sx + ex) / 2 - dy * 0.1;
  const cy = (sy + ey) / 2 + dx * 0.1;
  const r = (v: number): number => Math.round(v * 10) / 10;
  return { sx, sy, cx, cy, ex, ey, d: `M${r(sx)},${r(sy)} Q${r(cx)},${r(cy)} ${r(ex)},${r(ey)}` };
}

/** Ponto da curva quadrática no parâmetro u ∈ [0,1] (posição do pulso). */
export function pointOnEdge(g: EdgeGeometry, u: number): { x: number; y: number } {
  const v = 1 - u;
  return {
    x: v * v * g.sx + 2 * v * u * g.cx + u * u * g.ex,
    y: v * v * g.sy + 2 * v * u * g.cy + u * u * g.ey,
  };
}

/** Opacidade do pulso ao longo de sua janela (entra, viaja, some). */
export function pulseOpacity(phase: number): number {
  if (phase < 0.15) return phase / 0.15;
  if (phase > 1) return Math.max(0, 1 - (phase - 1) / 0.3);
  return 1;
}

/** Fase (s) do relógio em relação a um instante, módulo o ciclo. */
export function phaseOf(clock: number, start: number, total: number): number {
  return (((clock - start) % total) + total) % total;
}

/** Aceso entre `start` e o reset do ciclo. */
export function isLit(clock: number, start: number, tl: DagTimeline): boolean {
  return phaseOf(clock, start, tl.total) < tl.reset - start;
}

/** Índice do capítulo ativo no relógio. */
export function chapterAt(clock: number): number {
  let idx = 0;
  for (let i = 0; i < CHAPTER_STARTS.length; i++) if (clock >= CHAPTER_STARTS[i]) idx = i;
  return idx;
}
