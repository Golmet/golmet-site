import { COPY } from '../../shared/copy/copy';
import {
  ancestorsOf,
  buildCanonicalModel,
  buildInjectedModel,
  CANONICAL_EDGES,
  CANONICAL_NODES,
  CHAPTER_STARTS,
  chapterAt,
  createBodies,
  descendantsOf,
  edgeGeometry,
  HISTORY_NODES,
  isLit,
  pointOnEdge,
  pulseOpacity,
  stepPhysics,
} from './dag.model';

// CR-007 / RN-001-6/7/11 — modelo do DAG: estrutura do protótipo, cones de
// rastreabilidade, física com auto-cura e linha do tempo.
describe('DAG — modelo do grafo (RN-001-6/7)', () => {
  const model = buildCanonicalModel(COPY['pt-BR'].landing.dag.nodes);

  it('preserva o protótipo: 13 nós, 14 arestas, 6 capítulos e 7 estações', () => {
    expect(CANONICAL_NODES.length).toBe(13);
    expect(CANONICAL_EDGES.length).toBe(14);
    expect(CHAPTER_STARTS.length).toBe(6);
    expect(HISTORY_NODES.length).toBe(7);
    expect(new Set(CANONICAL_NODES.map((n) => n.id)).size).toBe(13);
    // toda aresta e estação referencia um nó existente
    const ids = new Set<string>(CANONICAL_NODES.map((n) => n.id));
    for (const e of CANONICAL_EDGES) {
      expect(ids.has(e.from)).toBe(true);
      expect(ids.has(e.to)).toBe(true);
    }
    for (const id of HISTORY_NODES) expect(ids.has(id)).toBe(true);
    // pesos de gravidade somam 1
    for (const n of CANONICAL_NODES) expect(n.gravity.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5);
  });

  it('é acíclico: nenhum nó é ancestral de si mesmo', () => {
    for (const n of model.nodes) {
      expect(ancestorsOf(n.id, model.edges).has(n.id)).toBe(false);
      expect(descendantsOf(n.id, model.edges).has(n.id)).toBe(false);
    }
  });

  it('ancestrais e descendentes de um nó (painel de rastreabilidade)', () => {
    expect([...ancestorsOf('gt', model.edges)].sort()).toEqual(
      ['an', 'cd', 'ch', 'dl', 'ev', 'mc', 'rq'].sort(),
    );
    expect([...descendantsOf('gt', model.edges)].sort()).toEqual(['ix', 'tr']);
    // origem: nada antes; fim da cadeia: nada depois
    expect(ancestorsOf('ch', model.edges).size).toBe(0);
    expect(descendantsOf('tr', model.edges).size).toBe(0);
    expect(descendantsOf('pk', model.edges).size).toBe(0);
    // o pack nasce de decisões e de mudanças
    expect([...ancestorsOf('pk', model.edges)].sort()).toEqual(['an', 'ch', 'cr', 'dc', 'rq']);
  });

  it('cena de arbitragem: só a aresta mc→gt é rejeitada; ev→gt passa', () => {
    const rejected = model.edges.filter((e) => e.reject);
    expect(rejected).toEqual([{ from: 'mc', to: 'gt', reject: true }]);
    const gt = model.nodes.find((n) => n.id === 'gt');
    expect(gt?.block).toEqual([11.2, 12.2]);
  });

  it('linha do tempo canônica: coreAt = 17.2, reset = 20 (protótipo)', () => {
    expect(model.timeline.coreAt).toBeCloseTo(17.2, 5);
    expect(model.timeline.reset).toBeCloseTo(20, 5);
    expect(model.timeline.total).toBeCloseTo(20.5, 5);
    expect(CHAPTER_STARTS[CHAPTER_STARTS.length - 1]).toBeCloseTo(model.timeline.coreAt, 5);
  });

  it('construção acumulativa: nó acende no seu atraso e apaga no reset', () => {
    const tl = model.timeline;
    const tr = model.nodes.find((n) => n.id === 'tr')!;
    expect(isLit(tr.delay - 0.1, tr.delay, tl)).toBe(false);
    expect(isLit(tr.delay + 0.1, tr.delay, tl)).toBe(true);
    expect(isLit(tl.reset + 0.1, tr.delay, tl)).toBe(false);
    expect(chapterAt(0)).toBe(0);
    expect(chapterAt(4.3)).toBe(1);
    expect(chapterAt(11.5)).toBe(3);
    expect(chapterAt(18)).toBe(5);
  });

  it('largura do nó cresce com o rótulo (pílula do locale)', () => {
    const pt = buildCanonicalModel(COPY['pt-BR'].landing.dag.nodes).nodes.find(
      (n) => n.id === 'cd',
    )!;
    const en = buildCanonicalModel(COPY.en.landing.dag.nodes).nodes.find((n) => n.id === 'cd')!;
    expect(pt.w).toBeGreaterThan(0);
    expect(pt.label).toBe('código-fonte');
    expect(en.label).toBe('source code');
  });

  describe('física leve (auto-cura)', () => {
    function settled() {
      const bodies = createBodies(model.nodes);
      for (let i = 0; i < 600; i++) stepPhysics(model.nodes, bodies, model.edges, null);
      return bodies;
    }

    it('é determinística e mantém os nós dentro dos limites', () => {
      const a = settled();
      const b = settled();
      for (const n of model.nodes) {
        const pa = a.get(n.id)!;
        const pb = b.get(n.id)!;
        expect(pa.x).toBe(pb.x);
        expect(pa.y).toBe(pb.y);
        expect(pa.x).toBeGreaterThanOrEqual(70);
        expect(pa.x).toBeLessThanOrEqual(830);
        expect(pa.y).toBeGreaterThanOrEqual(60);
        expect(pa.y).toBeLessThanOrEqual(795);
      }
    });

    it('nenhuma pílula fica por cima de outra após assentar', () => {
      const bodies = settled();
      const list = model.nodes.map((n) => ({ n, b: bodies.get(n.id)! }));
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const dx = Math.abs(list[i].b.x - list[j].b.x);
          const dy = Math.abs(list[i].b.y - list[j].b.y);
          const overlapX = dx < (list[i].n.w + list[j].n.w) / 2;
          const overlapY = dy < 28;
          expect(overlapX && overlapY).toBe(false);
        }
      }
    });

    it('nó arrastado volta ao ancoradouro (auto-cura)', () => {
      const bodies = settled();
      const dl = bodies.get('dl')!;
      const rest = { x: dl.x, y: dl.y };
      dl.x += 100;
      dl.vx = 0;
      for (let i = 0; i < 1500; i++) stepPhysics(model.nodes, bodies, model.edges, null);
      expect(Math.hypot(dl.x - rest.x, dl.y - rest.y)).toBeLessThan(2);
    });

    it('qualquer nó solto a 100px do repouso termina junto do seu ancoradouro', () => {
      // heurística herdada do protótipo: pode assentar noutro equilíbrio local
      // (vizinhos empurrados), mas sempre perto do ancoradouro semântico.
      for (const n of model.nodes) {
        for (const [dx, dy] of [
          [100, 0],
          [0, -100],
        ]) {
          const bodies = settled();
          const me = bodies.get(n.id)!;
          me.x += dx;
          me.y += dy;
          for (let i = 0; i < 1500; i++) stepPhysics(model.nodes, bodies, model.edges, null);
          expect(Math.hypot(me.x - n.ax, me.y - n.ay), n.id).toBeLessThan(80);
        }
      }
    });

    it('o nó em arraste não é movido pela física', () => {
      const bodies = settled();
      const an = bodies.get('an')!;
      an.x = 120;
      an.y = 90;
      stepPhysics(model.nodes, bodies, model.edges, 'an');
      expect(an.x).toBeCloseTo(120, 0);
    });
  });

  describe('geometria das arestas', () => {
    it('curva liga as bordas dos nós e o pulso percorre de ponta a ponta', () => {
      const bodies = createBodies(model.nodes);
      const g = edgeGeometry(bodies.get('ch')!, bodies.get('rq')!);
      expect(g.d.startsWith('M')).toBe(true);
      const p0 = pointOnEdge(g, 0);
      const p1 = pointOnEdge(g, 1);
      expect(p0.x).toBeCloseTo(g.sx, 5);
      expect(p1.y).toBeCloseTo(g.ey, 5);
    });

    it('opacidade do pulso: entra, viaja, some', () => {
      expect(pulseOpacity(0)).toBe(0);
      expect(pulseOpacity(0.5)).toBe(1);
      expect(pulseOpacity(1.3)).toBe(0);
    });
  });

  describe('grafo injetado (opção B do hook GOLMET_DAG)', () => {
    const injected = buildInjectedModel({
      nodes: [
        { id: 'a', label: 'a.md' },
        { id: 'b', label: 'b.md', x: 200, y: 200 },
        { id: 'c', label: 'c.md' },
      ],
      edges: [
        ['a', 'b'],
        ['b', 'c'],
        ['c', 'ghost'],
      ],
    });

    it('nós sem coordenada nascem em círculo; arestas órfãs são descartadas', () => {
      expect(injected.injected).toBe(true);
      expect(injected.edges.length).toBe(2);
      const a = injected.nodes[0];
      expect(Math.hypot(a.ax - 450, a.ay - 410)).toBeCloseTo(230, 3);
      expect(injected.nodes[1].ax).toBe(200);
      expect(injected.edges.some((e) => e.reject)).toBe(false);
    });

    it('linha do tempo deriva do último atraso', () => {
      expect(injected.timeline.coreAt).toBeCloseTo(0.2 + 2 * 1.15 + 1.2, 5);
    });
  });
});
