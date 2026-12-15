import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  OnInit,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';

import { COPY, Locale } from '../../shared/copy/copy';
import {
  ancestorsOf,
  Body,
  buildCanonicalModel,
  buildInjectedModel,
  CHAPTER_STARTS,
  chapterAt,
  createBodies,
  DagGraphInput,
  DagKind,
  DagModel,
  descendantsOf,
  edgeGeometry,
  HISTORY_NODES,
  HISTORY_STEP_SECONDS,
  isLit,
  phaseOf,
  pointOnEdge,
  pulseOpacity,
  stepPhysics,
  SUNS,
  VIEW_H,
  VIEW_W,
} from './dag.model';

// CR-007 / RN-001-7..9 — DAG de artefatos entre as camadas (ADR-016: COMPLEMENTA
// a cena de evidência de gm-tech). Componente standalone em TypeScript puro
// (SVG via template — sem D3/Cytoscape/libs de animação, sem iframe/innerHTML).
//
// DECISÃO DO HOOK `window.GOLMET_DAG` (RN-001-10) — OPÇÃO B: o modo "dados
// reais" do protótipo existe SOMENTE como `input()` tipado (`graph`); o site
// público não lê nem expõe nenhum global e o SSR/SSG não toca `window`. Testes
// (e módulos futuros) injetam o grafo pelo input. Toda API de browser
// (matchMedia, requestAnimationFrame, IntersectionObserver, eventos de ponteiro)
// fica atrás de `isPlatformBrowser`.
//
// prefers-reduced-motion: estado final estático e completo (sem relógio, sem
// reprodução automática, sem transições) e AINDA interativo — zoom, pan,
// arraste com auto-cura, seleção e painel (CR-007 restrição 2).

interface NodeView {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  readonly kind: DagKind;
  readonly x: number;
  readonly y: number;
  readonly ax: number;
  readonly ay: number;
  readonly w: number;
  readonly lit: boolean;
  readonly blocked: boolean;
}

interface EdgeView {
  readonly from: string;
  readonly to: string;
  readonly d: string;
  readonly lit: boolean;
  readonly reject: boolean;
  readonly dot: { readonly x: number; readonly y: number; readonly opacity: number };
}

interface DragState {
  readonly id: string;
  readonly startX: number;
  readonly startY: number;
  moved: number;
}

type Mode = 'map' | 'follow';
type ViewBox = readonly [number, number, number, number];

const DEFAULT_VIEW: ViewBox = [0, 0, VIEW_W, VIEW_H];
const SETTLE_STEPS = 600;
const MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Geometria fixa dos rótulos das três camadas (texto vem de copy.dag.rings). */
const RING_LAYOUT = [
  { x: 215, y: 150, size: 30, fill: 'var(--dag-gold)', lineY: [172, 189] },
  { x: 690, y: 140, size: 24, fill: 'var(--dag-text)', lineY: [162, 179] },
  { x: 450, y: 598, size: 26, fill: 'var(--dag-ember-light)', lineY: [616] },
] as const;

const HALOS = [
  { id: 'dag-halo-a', cx: 310, cy: 300, color: 'var(--dag-gold)', op: 0.16 },
  { id: 'dag-halo-b', cx: 590, cy: 300, color: 'var(--dag-silver)', op: 0.15 },
  { id: 'dag-halo-c', cx: 450, cy: 540, color: 'var(--dag-ember)', op: 0.15 },
] as const;

const SOLS = [
  { fill: 'var(--dag-gold)', glow: 'rgba(232,180,74,.8)' },
  { fill: 'var(--dag-silver-sun)', glow: 'rgba(185,191,199,.7)' },
  { fill: 'var(--dag-ember)', glow: 'rgba(255,107,53,.75)' },
] as const;

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''));
}

@Component({
  selector: 'app-dag-artefatos',
  templateUrl: './dag.html',
  styleUrl: './dag.scss',
  host: { '(keydown.escape)': 'closePanel()' },
})
export class DagArtefatos implements OnInit {
  /** locale da rota (RN-011) — texto SEMPRE de COPY[locale].landing.dag. */
  readonly locale = input<Locale>('en');
  /** Grafo injetado (opção B do hook GOLMET_DAG): só testes/módulos futuros. */
  readonly graph = input<DagGraphInput | undefined>(undefined);

  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly svgRef = viewChild<ElementRef<SVGSVGElement>>('svg');
  private readonly closeRef = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  private readonly browser = isPlatformBrowser(this.platformId);

  protected readonly t = computed(() => COPY[this.locale()].landing.dag);
  protected readonly model = computed<DagModel>(() => {
    const g = this.graph();
    return g ? buildInjectedModel(g) : buildCanonicalModel(this.t().nodes);
  });
  protected readonly rings = RING_LAYOUT;
  protected readonly halos = HALOS;
  protected readonly sols = SOLS;
  protected readonly suns = SUNS;

  // ── estado ──
  /** relógio da narração (s) */
  readonly clock = signal(0);
  readonly paused = signal(false);
  /** prefers-reduced-motion: reduce → estático e completo, ainda interativo */
  readonly calm = signal(false);
  readonly mode = signal<Mode>('map');
  readonly histIdx = signal(0);
  readonly selected = signal<string | null>(null);
  private readonly hovered = signal<string | null>(null);
  protected readonly viewBox = signal<ViewBox>(DEFAULT_VIEW);

  // ── visão (recalculada a cada passo) ──
  protected readonly nodeViews = signal<readonly NodeView[]>([]);
  protected readonly edgeViews = signal<readonly EdgeView[]>([]);
  protected readonly sunGlow = signal<readonly { halo: number; sol: number }[]>([
    { halo: 0.45, sol: 0.5 },
    { halo: 0.45, sol: 0.5 },
    { halo: 0.45, sol: 0.5 },
  ]);
  protected readonly verdict = signal<{ on: boolean; x: number; y: number }>({
    on: false,
    x: 190,
    y: 342,
  });

  protected readonly viewBoxAttr = computed(() => this.viewBox().join(' '));
  protected readonly coreOn = computed(() => {
    const tl = this.model().timeline;
    return this.mode() === 'map' && isLit(this.clock(), tl.coreAt, tl);
  });
  protected readonly chapter = computed(() =>
    this.model().injected ? 0 : chapterAt(this.clock()),
  );
  protected readonly lastChapter = CHAPTER_STARTS.length - 1;
  protected readonly capHidden = computed(
    () =>
      this.mode() === 'map' &&
      !this.model().injected &&
      this.clock() >= this.model().timeline.reset,
  );
  /** capítulo/passo atual — detecta avanço automático */
  private readonly capKey = computed(() =>
    this.mode() === 'follow' ? this.histIdx() : this.chapter(),
  );
  /** a pessoa acionou chip/scrubber e o capítulo ainda não avançou sozinho */
  private readonly userNav = signal(false);
  private navKey = -1;
  /**
   * Região viva da legenda: anuncia só com loop pausado, reduced-motion ou
   * navegação acionada pela pessoa; silenciosa na reprodução automática.
   */
  protected readonly capLive = computed(() =>
    this.paused() || this.calm() || this.userNav() ? 'polite' : 'off',
  );
  protected readonly chipCount = computed(() =>
    this.mode() === 'follow'
      ? HISTORY_NODES.length
      : this.model().injected
        ? 0
        : CHAPTER_STARTS.length,
  );
  protected readonly chips = computed(() => Array.from({ length: this.chipCount() }, (_, i) => i));
  protected readonly showChips = computed(
    () => this.chipCount() > 0 && (!this.calm() || this.mode() === 'follow'),
  );
  protected readonly showScrubber = computed(
    () => !this.calm() && this.mode() === 'map' && !this.model().injected,
  );
  protected readonly showPause = computed(() => !this.calm() && !this.model().injected);

  protected readonly caption = computed(() => {
    const t = this.t();
    if (this.mode() === 'follow') {
      const i = this.histIdx();
      const h = t.history[i];
      return { n: `${i + 1}/${HISTORY_NODES.length}`, text: `${h.title} — ${h.source}` };
    }
    if (this.model().injected) return { n: '◆', text: t.realCaption };
    const c = this.chapter();
    return {
      n: c === this.lastChapter ? '◆' : `${c + 1}/${this.lastChapter}`,
      text: t.chapters[c],
    };
  });

  // ── rastreabilidade ──
  private readonly focusId = computed(() =>
    this.mode() === 'map' ? (this.selected() ?? this.hovered()) : null,
  );
  protected readonly rel = computed(() => {
    const id = this.focusId();
    const edges = this.model().edges;
    return id
      ? { id, anc: ancestorsOf(id, edges), desc: descendantsOf(id, edges) }
      : { id: null as string | null, anc: new Set<string>(), desc: new Set<string>() };
  });
  protected readonly panelNode = computed(() => {
    const id = this.selected();
    return id ? (this.model().nodes.find((n) => n.id === id) ?? null) : null;
  });
  protected readonly panelBefore = computed(() => this.listFor(this.panelNode()?.id, 'before'));
  protected readonly panelAfter = computed(() => this.listFor(this.panelNode()?.id, 'after'));

  // ── modo "Siga uma regra" ──
  protected readonly station = computed(() => {
    const i = this.histIdx();
    return {
      id: HISTORY_NODES[i] as string,
      copy: this.t().history[i],
      index: i,
      total: HISTORY_NODES.length,
    };
  });
  private readonly visited = computed(
    () => new Set<string>(HISTORY_NODES.slice(0, this.histIdx() + 1)),
  );
  protected readonly card = computed(() => {
    const st = this.station();
    const n = this.nodeViews().find((v) => v.id === st.id);
    const [vx, vy, vw, vh] = this.viewBox();
    if (!n) return { left: 50, top: 50, flip: false };
    const flip = ((n.x - vx) / vw) * 100 > 55;
    // o cartão nasce ao lado da pílula (não por cima dela)
    const edge = flip ? n.x - n.w / 2 : n.x + n.w / 2;
    const top = ((n.y - vy) / vh) * 100;
    return { left: ((edge - vx) / vw) * 100, top: Math.max(14, Math.min(70, top)), flip };
  });

  // ── motor ──
  private bodies = new Map<string, Body>();
  private bodiesFor: DagModel | null = null;
  private histT = 0;
  private drag: DragState | null = null;
  private pan: { x: number; y: number; moved: number } | null = null;
  private raf = 0;
  private lastMs: number | null = null;
  private visible = true;
  private mql: MediaQueryList | null = null;
  private keyboardOpened = false;
  /** maior deslocamento (px) de um nó no último passo — critério de repouso */
  private lastShift = Infinity;

  constructor() {
    if (this.browser) {
      const win = this.doc.defaultView;
      if (win && typeof win.matchMedia === 'function') {
        this.mql = win.matchMedia(MOTION_QUERY);
        this.calm.set(this.mql.matches);
      }
    }
    afterNextRender(() => this.startBrowserSide());
    this.destroyRef.onDestroy(() => this.teardown());
  }

  ngOnInit(): void {
    this.ensureBodies();
    this.render();
  }

  // ── ciclo de vida do browser ──
  private io: IntersectionObserver | null = null;
  private onMotionChange = (e: MediaQueryListEvent): void => this.applyCalm(e.matches);

  private startBrowserSide(): void {
    this.mql?.addEventListener?.('change', this.onMotionChange);
    if (typeof IntersectionObserver !== 'undefined') {
      this.io = new IntersectionObserver((entries) => {
        this.visible = entries.some((e) => e.isIntersecting);
        if (this.visible) this.ensureLoop();
      });
      this.io.observe(this.host.nativeElement);
    }
    if (this.calm()) {
      this.applyCalm(true);
    } else {
      this.ensureLoop();
    }
  }

  private teardown(): void {
    if (this.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.io?.disconnect();
    this.mql?.removeEventListener?.('change', this.onMotionChange);
  }

  private applyCalm(calm: boolean): void {
    this.calm.set(calm);
    if (calm) {
      this.settle();
      this.clock.set(this.model().timeline.coreAt + 0.01);
      this.render();
    } else {
      this.clock.set(0);
      this.histT = 0;
      this.ensureLoop();
    }
  }

  private ensureBodies(): void {
    const m = this.model();
    if (this.bodiesFor === m) return;
    this.bodiesFor = m;
    this.bodies = createBodies(m.nodes);
    if (this.calm()) {
      this.settle();
      this.clock.set(m.timeline.coreAt + 0.01);
    }
  }

  private settle(): void {
    const m = this.model();
    for (let i = 0; i < SETTLE_STEPS; i++) stepPhysics(m.nodes, this.bodies, m.edges, null);
  }

  private canLoop(): boolean {
    return this.browser && typeof requestAnimationFrame === 'function';
  }

  private ensureLoop(): void {
    if (this.raf || !this.canLoop()) return;
    this.lastMs = null;
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (ms: number): void => {
    this.raf = 0;
    const dt = this.lastMs == null ? 0 : Math.min(0.1, (ms - this.lastMs) / 1000);
    this.lastMs = ms;
    this.advance(dt);
    const resting = this.calm() && !this.drag && this.lastShift < 0.3;
    if (this.visible && !resting) this.raf = requestAnimationFrame(this.frame);
  };

  /**
   * Um passo do motor (física + relógio + visão). Público para os testes
   * dirigirem o tempo sem depender de requestAnimationFrame.
   */
  advance(dt: number): void {
    this.ensureBodies();
    const m = this.model();
    if (!this.paused() && !this.calm()) {
      if (this.mode() === 'follow') {
        this.histT += dt;
        if (this.histT >= HISTORY_STEP_SECONDS)
          this.goStep((this.histIdx() + 1) % HISTORY_NODES.length);
      } else {
        this.clock.set((this.clock() + dt) % m.timeline.total);
      }
    }
    if (this.userNav() && this.capKey() !== this.navKey) this.userNav.set(false);
    const before = [...this.bodies.values()].map((b) => [b.x, b.y]);
    stepPhysics(m.nodes, this.bodies, m.edges, this.drag?.id ?? null);
    this.lastShift = [...this.bodies.values()].reduce(
      (max, b, i) => Math.max(max, Math.abs(b.x - before[i][0]), Math.abs(b.y - before[i][1])),
      0,
    );
    this.render();
  }

  private render(): void {
    this.ensureBodies();
    const m = this.model();
    const tl = m.timeline;
    const t = this.clock();
    const litBySun = [0, 0, 0];
    const totBySun = [0, 0, 0];
    const byId = new Map<string, { b: Body; node: (typeof m.nodes)[number] }>();

    const nodes = m.nodes.map((n): NodeView => {
      const b = this.bodies.get(n.id) as Body;
      byId.set(n.id, { b, node: n });
      const lit = isLit(t, n.delay, tl);
      totBySun[n.sun]++;
      if (lit) litBySun[n.sun]++;
      const blocked = !!n.block && phaseOf(t, n.block[0], tl.total) < n.block[1] - n.block[0];
      return {
        id: n.id,
        label: n.label,
        desc: n.desc,
        kind: n.kind,
        x: b.x,
        y: b.y,
        ax: n.ax,
        ay: n.ay,
        w: n.w,
        lit,
        blocked,
      };
    });

    const edges = m.edges.map((e): EdgeView => {
      const p = byId.get(e.from);
      const q = byId.get(e.to);
      if (!p || !q)
        return {
          from: e.from,
          to: e.to,
          d: '',
          lit: false,
          reject: false,
          dot: { x: 0, y: 0, opacity: 0 },
        };
      const geo = edgeGeometry(p.b, q.b);
      const reject = !!e.reject && !m.injected;
      const start = reject ? (q.node.block?.[0] ?? q.node.delay) - 1 : q.node.delay - 1;
      const pulseSpan = reject ? 1.4 : 1.3;
      const lit = !reject && isLit(t, q.node.delay, tl);
      const ph = phaseOf(t, start, tl.total);
      let dot = { x: 0, y: 0, opacity: 0 };
      if (ph < pulseSpan) {
        const pt = pointOnEdge(geo, Math.min(ph, 1));
        dot = { x: pt.x, y: pt.y, opacity: pulseOpacity(ph) };
      }
      return { from: e.from, to: e.to, d: geo.d, lit, reject, dot };
    });

    const isMap = this.mode() === 'map';
    this.sunGlow.set(
      [0, 1, 2].map((i) => {
        const fr = totBySun[i] ? litBySun[i] / totBySun[i] : 0;
        return isMap
          ? { halo: +(0.45 + 0.55 * fr).toFixed(3), sol: +(0.5 + 0.5 * fr).toFixed(3) }
          : { halo: 0.12, sol: 0.12 };
      }),
    );
    const blocker = nodes.find((n) => n.blocked);
    this.verdict.set(
      blocker ? { on: true, x: blocker.x, y: blocker.y + 34 } : { ...this.verdict(), on: false },
    );
    this.nodeViews.set(nodes);
    this.edgeViews.set(edges);
  }

  // ── controles de narração ──
  protected togglePause(): void {
    this.paused.update((p) => !p);
  }

  protected setMode(mode: Mode): void {
    if (this.model().injected || this.mode() === mode) return;
    this.mode.set(mode);
    this.selected.set(null);
    this.hovered.set(null);
    if (mode === 'follow') {
      this.histIdx.set(0);
      this.histT = 0;
    }
    this.render();
  }

  protected goChip(i: number): void {
    if (this.mode() === 'follow') {
      this.goStep(i);
    } else {
      this.clock.set(CHAPTER_STARTS[i]);
      this.render();
    }
    this.markUserNav();
  }

  private markUserNav(): void {
    this.navKey = this.capKey();
    this.userNav.set(true);
  }

  private goStep(i: number): void {
    this.histIdx.set(i);
    this.histT = 0;
  }

  protected chipLabel(i: number): string {
    if (this.mode() === 'follow') return String(i + 1);
    return i === this.lastChapter ? '◆' : `${i + 1}/${this.lastChapter}`;
  }

  protected chipAria(i: number): string {
    const hud = this.t().hud;
    if (this.mode() === 'follow')
      return fill(hud.stepAria, { n: i + 1, total: HISTORY_NODES.length });
    return i === this.lastChapter
      ? hud.finalAria
      : fill(hud.chapterAria, { n: i + 1, total: this.lastChapter });
  }

  protected chipActive(i: number): boolean {
    return this.mode() === 'follow' ? i === this.histIdx() : i === this.chapter();
  }

  protected seek(ev: Event): void {
    const v = Number(ev.currentTarget instanceof HTMLInputElement ? ev.currentTarget.value : NaN);
    const tl = this.model().timeline;
    this.clock.set(Math.max(0, Math.min(tl.reset - 0.01, Number.isFinite(v) ? v : 0)));
    this.render();
    this.markUserNav();
  }

  // ── seleção / painel ──
  protected select(id: string, viaKeyboard = false): void {
    if (this.mode() !== 'map') return;
    this.keyboardOpened = this.keyboardOpened || viaKeyboard;
    this.selected.set(id);
    this.hovered.set(null);
    if (viaKeyboard)
      afterNextRender(() => this.closeRef()?.nativeElement.focus(), { injector: this.injector });
  }

  closePanel(): void {
    const id = this.selected();
    if (!id) return;
    this.selected.set(null);
    if (this.keyboardOpened) {
      this.keyboardOpened = false;
      afterNextRender(
        () => this.host.nativeElement.querySelector<SVGGElement>(`[data-node="${id}"]`)?.focus(),
        { injector: this.injector },
      );
    }
  }

  private listFor(id: string | undefined, dir: 'before' | 'after') {
    if (!id) return [];
    const m = this.model();
    const set = dir === 'before' ? ancestorsOf(id, m.edges) : descendantsOf(id, m.edges);
    return m.nodes.filter((n) => set.has(n.id));
  }

  protected kindLabel(kind: DagKind): string {
    return this.t().panel.kind[kind];
  }

  protected panelLabel(label: string): string {
    return fill(this.t().panel.label, { name: label });
  }

  protected nodeAria(n: NodeView): string {
    return `${n.label} — ${this.kindLabel(n.kind)}. ${n.desc} ${this.t().panel.nodeHint}`;
  }

  protected isAnc(id: string): boolean {
    return this.rel().anc.has(id);
  }
  protected isDesc(id: string): boolean {
    return this.rel().desc.has(id);
  }
  protected isDim(id: string): boolean {
    const r = this.rel();
    return r.id !== null && r.id !== id && !r.anc.has(id) && !r.desc.has(id);
  }
  protected isStation(id: string): boolean {
    return this.mode() === 'follow' && this.station().id === id;
  }
  protected isTrail(id: string): boolean {
    return this.mode() === 'follow' && this.visited().has(id) && this.station().id !== id;
  }
  protected edgeUp(e: EdgeView): boolean {
    const r = this.rel();
    return (
      r.id !== null && (r.anc.has(e.to) || e.to === r.id) && (r.anc.has(e.from) || e.from === r.id)
    );
  }
  protected edgeDown(e: EdgeView): boolean {
    const r = this.rel();
    return (
      r.id !== null &&
      (r.desc.has(e.from) || e.from === r.id) &&
      (r.desc.has(e.to) || e.to === r.id)
    );
  }
  protected edgeDim(e: EdgeView): boolean {
    return this.rel().id !== null && !this.edgeUp(e) && !this.edgeDown(e);
  }
  protected edgeTrail(e: EdgeView): boolean {
    return this.mode() === 'follow' && this.visited().has(e.from) && this.visited().has(e.to);
  }

  // ── ponteiro: arraste de nós, pan, zoom ──
  private toSvg(ev: { clientX: number; clientY: number }): { x: number; y: number } {
    const [vx, vy, vw, vh] = this.viewBox();
    const r = this.svgRef()?.nativeElement.getBoundingClientRect();
    const w = r?.width || vw;
    const h = r?.height || vh;
    return {
      x: vx + ((ev.clientX - (r?.left ?? 0)) / w) * vw,
      y: vy + ((ev.clientY - (r?.top ?? 0)) / h) * vh,
    };
  }

  protected onNodeDown(ev: PointerEvent, id: string): void {
    ev.stopPropagation();
    this.drag = { id, startX: ev.clientX, startY: ev.clientY, moved: 0 };
    this.svgRef()?.nativeElement.setPointerCapture?.(ev.pointerId);
    this.ensureLoop();
  }

  protected onBgDown(ev: PointerEvent): void {
    this.pan = { x: ev.clientX, y: ev.clientY, moved: 0 };
    this.svgRef()?.nativeElement.setPointerCapture?.(ev.pointerId);
  }

  protected onMove(ev: PointerEvent): void {
    if (this.drag) {
      const body = this.bodies.get(this.drag.id);
      if (!body) return;
      const p = this.toSvg(ev);
      this.drag.moved =
        Math.abs(ev.clientX - this.drag.startX) + Math.abs(ev.clientY - this.drag.startY);
      body.vx = 0;
      body.vy = 0;
      body.x = Math.max(70, Math.min(830, p.x));
      body.y = Math.max(60, Math.min(795, p.y));
      this.render();
      return;
    }
    if (this.pan) {
      const dx = ev.clientX - this.pan.x;
      const dy = ev.clientY - this.pan.y;
      this.pan.moved += Math.abs(dx) + Math.abs(dy);
      const [vx, vy, vw, vh] = this.viewBox();
      const width = this.svgRef()?.nativeElement.getBoundingClientRect().width || vw;
      this.viewBox.set([vx - (dx * vw) / width, vy - (dy * vw) / width, vw, vh]);
      this.pan.x = ev.clientX;
      this.pan.y = ev.clientY;
    }
  }

  protected onUp(): void {
    if (this.drag) {
      const { id, moved } = this.drag;
      this.drag = null;
      const body = this.bodies.get(id);
      if (body) {
        body.vx = 0;
        body.vy = 0;
      }
      if (moved < 4) this.select(id);
      this.ensureLoop(); // auto-cura: a mola devolve o nó ao ancoradouro
      return;
    }
    if (this.pan) {
      if (this.pan.moved < 4) this.closePanel();
      this.pan = null;
    }
  }

  protected onNodeEnter(ev: PointerEvent, id: string): void {
    if (ev.pointerType === 'mouse' && !this.selected() && this.mode() === 'map')
      this.hovered.set(id);
  }

  protected onNodeLeave(): void {
    this.hovered.set(null);
  }

  protected onNodeFocus(id: string): void {
    if (!this.selected() && this.mode() === 'map') this.hovered.set(id);
  }

  protected onWheel(ev: WheelEvent): void {
    // Zoom por roda só com Ctrl/Cmd (e pinça do trackpad): a roda simples
    // continua rolando a página — a seção não prende o scroll do visitante.
    if (!(ev.ctrlKey || ev.metaKey)) return;
    ev.preventDefault();
    this.zoomBy(Math.exp(ev.deltaY * 0.0012), this.toSvg(ev));
  }

  protected zoomBy(k: number, center?: { x: number; y: number }): void {
    const [vx, vy, vw] = this.viewBox();
    const w = Math.max(300, Math.min(VIEW_W, vw * k));
    if (w >= VIEW_W) {
      this.viewBox.set(DEFAULT_VIEW);
      return;
    }
    const f = w / vw;
    const c = center ?? { x: vx + vw / 2, y: vy + (VIEW_H * vw) / VIEW_W / 2 };
    this.viewBox.set([c.x - (c.x - vx) * f, c.y - (c.y - vy) * f, w, (VIEW_H * w) / VIEW_W]);
  }

  protected resetView(): void {
    this.viewBox.set(DEFAULT_VIEW);
  }

  protected onDbl(ev: MouseEvent): void {
    if (!(ev.target as Element | null)?.closest?.('.n')) this.resetView();
  }
}
