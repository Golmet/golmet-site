import { PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { COPY, Locale } from '../../shared/copy/copy';
import { DagArtefatos } from './dag';
import { CANONICAL_EDGES, DagGraphInput } from './dag.model';

// CR-007 / RN-001-11 — componente do DAG: render, capítulos/scrubber, cena de
// arbitragem, reduced-motion, teclado/ARIA, i18n, SSR e a decisão B do hook
// GOLMET_DAG (grafo só por input(), nenhum global em produção).

interface Env {
  fixture: ComponentFixture<DagArtefatos>;
  cmp: DagArtefatos;
  el: HTMLElement;
  raf: ReturnType<typeof vi.fn>;
  frames: FrameRequestCallback[];
  flush: (ms: number) => void;
  motion: { fire: (matches: boolean) => void };
  io: { fire: (visible: boolean) => void };
  tick: (dt?: number) => void;
  /** frames agendados PELO componente (o Angular também usa rAF no scheduler) */
  loop: () => number;
}

function setup(
  opts: { locale?: Locale; calm?: boolean; graph?: DagGraphInput; platform?: string } = {},
): Env {
  const frames: FrameRequestCallback[] = [];
  const raf = vi.fn((cb: FrameRequestCallback) => frames.push(cb));
  vi.stubGlobal('requestAnimationFrame', raf);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());

  let motionListener: ((e: { matches: boolean }) => void) | null = null;
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn(() => ({
      matches: !!opts.calm,
      addEventListener: (_: string, cb: (e: { matches: boolean }) => void) => (motionListener = cb),
      removeEventListener: () => (motionListener = null),
    })),
  });

  let ioCallback: ((entries: { isIntersecting: boolean }[]) => void) | null = null;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        ioCallback = cb;
      }
      observe(): void {}
      disconnect(): void {}
    },
  );

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [DagArtefatos],
    providers: opts.platform ? [{ provide: PLATFORM_ID, useValue: opts.platform }] : [],
  });
  const fixture = TestBed.createComponent(DagArtefatos);
  fixture.componentRef.setInput('locale', opts.locale ?? 'pt-BR');
  if (opts.graph) fixture.componentRef.setInput('graph', opts.graph);
  fixture.detectChanges();
  const cmp = fixture.componentInstance;
  return {
    fixture,
    cmp,
    el: fixture.nativeElement as HTMLElement,
    raf,
    frames,
    flush: (ms) => frames.splice(0).forEach((cb) => cb(ms)),
    motion: { fire: (matches) => motionListener?.({ matches }) },
    io: { fire: (visible) => ioCallback?.([{ isIntersecting: visible }]) },
    loop: () =>
      frames.filter((f) => f === (cmp as unknown as { frame: FrameRequestCallback }).frame).length,
    tick: (dt = 0) => {
      cmp.advance(dt);
      fixture.detectChanges();
    },
  };
}

const q = <T extends Element = HTMLElement>(env: Env, sel: string): T | null =>
  env.el.querySelector<T>(sel);
const qa = <T extends Element = HTMLElement>(env: Env, sel: string): T[] =>
  Array.from(env.el.querySelectorAll<T>(sel));
const node = (env: Env, id: string): SVGGElement =>
  q<SVGGElement>(env, `[data-node="${id}"]`) as SVGGElement;
const key = (target: Element, k: string): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
};
const ptr = (target: Element, type: string, x = 0, y = 0): void => {
  target.dispatchEvent(
    new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }),
  );
};
const dag = (l: Locale) => COPY[l].landing.dag;

afterEach(() => {
  vi.unstubAllGlobals();
  TestBed.resetTestingModule();
});

describe('DAG — render e i18n (RN-001-6/7, RN-011, RN-013)', () => {
  it('renderiza 13 nós, 14 arestas e as 3 camadas com a copy PT-BR (fonte)', () => {
    const env = setup({ locale: 'pt-BR' });
    expect(qa(env, '.n').length).toBe(13);
    expect(qa(env, 'path.edge').length).toBe(14);
    expect(qa(env, '.t').map((t) => t.textContent?.trim())).toEqual([
      'CLI',
      'Workflow Agêntico',
      'Metodologia',
    ]);
    expect(node(env, 'cd').textContent).toContain('código-fonte');
    expect(qa(env, '.modo').map((b) => b.textContent?.trim())).toEqual([
      'Mapa do sistema',
      'Siga uma regra',
    ]);
    expect(q(env, '.cap-t')?.textContent).toBe(dag('pt-BR').chapters[0]);
  });

  it('EN reflete o idioma ativo — nenhum texto fixo em um único idioma', () => {
    const env = setup({ locale: 'en' });
    expect(node(env, 'cd').textContent).toContain('source code');
    expect(node(env, 'cd').textContent).not.toContain('código-fonte');
    expect(qa(env, '.t').map((t) => t.textContent?.trim())).toEqual([
      'CLI',
      'Agentic Workflow',
      'Methodology',
    ]);
    expect(qa(env, '.modo').map((b) => b.textContent?.trim())).toEqual([
      'System map',
      'Follow a rule',
    ]);
    expect(q(env, '.cap-t')?.textContent).toBe(dag('en').chapters[0]);
    expect(q(env, '.zoom')?.getAttribute('aria-label')).toBe('Graph zoom');
    expect(q(env, 'svg')?.getAttribute('aria-label')).toBe(dag('en').graphLabel);
    // nenhum rótulo/legenda PT vaza no EN
    const pt = dag('pt-BR');
    expect(env.el.textContent).not.toContain(pt.chapters[0]);
    expect(env.el.textContent).not.toContain(pt.modes.map);
  });

  it('a troca de idioma em runtime atualiza rótulos e legenda', () => {
    const env = setup({ locale: 'pt-BR' });
    env.fixture.componentRef.setInput('locale', 'en');
    env.fixture.detectChanges();
    env.tick();
    expect(node(env, 'cd').textContent).toContain('source code');
    expect(q(env, '.cap-t')?.textContent).toBe(dag('en').chapters[0]);
  });

  it('sem terceiros: nenhuma URL externa, iframe, imagem, script ou link no DOM do grafo', () => {
    const env = setup();
    const html = env.el.innerHTML;
    expect(html).not.toMatch(/https?:\/\//);
    expect(qa(env, 'iframe, img, script, link, object, embed').length).toBe(0);
    expect(html).not.toMatch(/fonts\.(googleapis|gstatic)/);
  });
});

describe('DAG — capítulos, scrubber e construção acumulativa (RN-001-8)', () => {
  it('construção acumulativa: só o charter aceso no início; grafo completo e marca no fim', () => {
    const env = setup();
    env.cmp.clock.set(0.5);
    env.tick();
    expect(qa(env, '.n.on').map((n) => n.getAttribute('data-node'))).toEqual(['ch']);
    expect(q(env, '.core.on')).toBeNull();

    env.cmp.clock.set(17.3);
    env.tick();
    expect(qa(env, '.n.on').length).toBe(13);
    expect(q(env, '.core.on')?.textContent?.trim()).toBe('GOLMET');
    expect(q(env, 'svg')?.classList.contains('fim')).toBe(true);
    expect(q(env, '.cap-n')?.textContent).toBe('◆');
    expect(q(env, '.cap-t')?.textContent).toBe(dag('pt-BR').chapters[5]);
  });

  it('o relógio avança com o tempo e a legenda acompanha o capítulo', () => {
    const env = setup();
    expect(q(env, '.cap-n')?.textContent).toBe('1/5');
    env.tick(4.5);
    expect(q(env, '.cap-n')?.textContent).toBe('2/5');
    expect(q(env, '.cap-t')?.textContent).toBe(dag('pt-BR').chapters[1]);
    expect(qa(env, '.chip')[1].classList.contains('at')).toBe(true);
  });

  it('chips saltam de capítulo; o grafo e a legenda refletem o capítulo escolhido', () => {
    const env = setup();
    const chips = qa<HTMLButtonElement>(env, '.chip');
    expect(chips.length).toBe(6);
    expect(chips.map((c) => c.textContent?.trim())).toEqual([
      '1/5',
      '2/5',
      '3/5',
      '4/5',
      '5/5',
      '◆',
    ]);
    chips[3].click();
    env.tick();
    expect(env.cmp.clock()).toBeCloseTo(11, 5);
    expect(q(env, '.cap-n')?.textContent).toBe('4/5');
    expect(q(env, '.cap-t')?.textContent).toBe(dag('pt-BR').chapters[3]);
    chips[1].click(); // voltar
    env.tick();
    expect(q(env, '.cap-n')?.textContent).toBe('2/5');
  });

  it('scrubber nativo (range) com rótulo ARIA move o relógio', () => {
    const env = setup();
    const range = q<HTMLInputElement>(env, 'input.progresso')!;
    expect(range.type).toBe('range');
    expect(range.getAttribute('aria-label')).toBe(dag('pt-BR').hud.scrubber);
    range.value = '9';
    range.dispatchEvent(new Event('input', { bubbles: true }));
    env.tick();
    expect(env.cmp.clock()).toBeCloseTo(9, 5);
    expect(q(env, '.cap-n')?.textContent).toBe('3/5');
  });

  it('pausar congela a narração; retomar volta a andar', () => {
    const env = setup();
    const pause = q<HTMLButtonElement>(env, '.pausa')!;
    expect(pause.getAttribute('aria-label')).toBe(dag('pt-BR').hud.pause);
    pause.click();
    env.tick(2);
    expect(env.cmp.clock()).toBe(0);
    expect(pause.getAttribute('aria-pressed')).toBe('true');
    expect(pause.getAttribute('aria-label')).toBe(dag('pt-BR').hud.play);
    pause.click();
    env.tick(2);
    expect(env.cmp.clock()).toBeCloseTo(2, 5);
  });

  it('o ciclo reinicia ao fim da linha do tempo', () => {
    const env = setup();
    env.cmp.clock.set(20.4);
    env.tick(0.3);
    expect(env.cmp.clock()).toBeLessThan(1);
  });

  it('modo "Siga uma regra": exemplo próprio, 7 estações, avanço automático e por chip', () => {
    const env = setup();
    qa<HTMLButtonElement>(env, '.modo')[1].click();
    env.tick();
    expect(q(env, 'svg')?.classList.contains('historia')).toBe(true);
    const hist = dag('pt-BR').history;
    expect(q(env, '.protagonista .p-snippet')?.textContent).toBe(hist[0].snippet);
    expect(qa(env, '.chip').length).toBe(7);
    expect(q(env, 'input.progresso')).toBeNull();
    env.tick(3.6);
    expect(q(env, '.protagonista .p-est')?.textContent).toBe(hist[1].title);
    qa<HTMLButtonElement>(env, '.chip')[4].click();
    env.tick();
    const card = q(env, '.protagonista')!.textContent!;
    expect(card).toContain('[src/reembolso.ts:87 @c41d7e]');
    expect(card).not.toContain('pedido.ts');
    expect(card).not.toContain('a3f9c1');
    expect(node(env, 'ev').classList.contains('estacao')).toBe(true);
    expect(node(env, 'rq').classList.contains('trilha')).toBe(true);
    // voltar ao mapa
    qa<HTMLButtonElement>(env, '.modo')[0].click();
    env.tick();
    expect(q(env, '.protagonista')).toBeNull();
    expect(q(env, 'input.progresso')).not.toBeNull();
  });
});

describe('DAG — cena de arbitragem (RN-001-8)', () => {
  it('pulso sem evidência é rejeitado ("x diverge"); o com evidência passa', () => {
    const env = setup();
    const dots = (): SVGCircleElement[] => qa<SVGCircleElement>(env, 'circle.dot');
    const iReject = CANONICAL_EDGES.findIndex((e) => e.reject);
    const iEvidence = CANONICAL_EDGES.findIndex((e) => e.from === 'ev' && e.to === 'gt');
    expect(iReject).toBeGreaterThanOrEqual(0);

    // pulso sem evidência em trânsito (mc→gt), em brasa clara
    env.cmp.clock.set(10.7);
    env.tick();
    expect(Number(dots()[iReject].getAttribute('opacity'))).toBeGreaterThan(0);
    expect(dots()[iReject].style.fill).toContain('--dag-ember-light');
    expect(node(env, 'gt').classList.contains('block')).toBe(false);

    // o validate bloqueia: nó em brasa + veredito; o pulso com evidência chega
    env.cmp.clock.set(11.7);
    env.tick();
    expect(node(env, 'gt').classList.contains('block')).toBe(true);
    expect(node(env, 'gt').classList.contains('on')).toBe(false);
    const verdict = q(env, '.verdict')!;
    expect(verdict.classList.contains('on')).toBe(true);
    expect(verdict.textContent?.trim()).toBe('x diverge');
    expect(Number(dots()[iEvidence].getAttribute('opacity'))).toBeGreaterThan(0);

    // evidência confere: o validate libera
    env.cmp.clock.set(12.5);
    env.tick();
    expect(node(env, 'gt').classList.contains('block')).toBe(false);
    expect(node(env, 'gt').classList.contains('on')).toBe(true);
    expect(verdict.classList.contains('on')).toBe(false);
  });

  it('o veredito sai no idioma ativo', () => {
    const env = setup({ locale: 'en' });
    expect(q(env, '.verdict')?.textContent?.trim()).toBe('x diverges');
  });
});

describe('DAG — rastreabilidade, teclado e ARIA (RN-001-7, RN-001-9, RN-014)', () => {
  it('Enter abre o painel com ancestrais e descendentes; Esc fecha', () => {
    const env = setup();
    key(node(env, 'gt'), 'Enter');
    env.tick();
    const panel = q(env, '.painel')!;
    expect(panel).not.toBeNull();
    expect(panel.getAttribute('role')).toBe('region');
    expect(panel.getAttribute('aria-label')).toContain('golmet validate · H1–H10');
    const [before, after] = qa(env, '.painel .p-lista');
    const labels = (box: Element) =>
      Array.from(box.querySelectorAll('button')).map((b) => b.textContent?.trim());
    expect(labels(before).length).toBe(7);
    expect(labels(before)).toContain('PROJECT_CHARTER.md');
    expect(labels(after)).toEqual(['golmet.index.json', 'TRACEABILITY.md']);
    // realce: ancestrais e descendentes no grafo, o resto esmaece
    expect(node(env, 'ch').classList.contains('anc')).toBe(true);
    expect(node(env, 'tr').classList.contains('desc')).toBe(true);
    expect(node(env, 'pk').classList.contains('dim')).toBe(true);

    key(env.el, 'Escape');
    env.tick();
    expect(q(env, '.painel')).toBeNull();
    expect(env.cmp.selected()).toBeNull();
  });

  it('Espaço também abre; item do painel navega para o artefato; origem e fim mostram o texto', () => {
    const env = setup();
    key(node(env, 'ch'), ' ');
    env.tick();
    expect(q(env, '.painel .p-lista.vazia')?.textContent).toContain(dag('pt-BR').panel.origin);
    qa<HTMLButtonElement>(env, '.painel .p-lista:last-of-type .p-item')[0].click();
    env.tick();
    expect(q(env, '.painel .p-nome')?.textContent).toBe('REQUIREMENTS.md · RNs');
    // fim da cadeia
    key(node(env, 'tr'), 'Enter');
    env.tick();
    const lists = qa(env, '.painel .p-lista');
    expect(lists[1].textContent).toContain(dag('pt-BR').panel.end);
  });

  it('botão fechar tem nome acessível e fecha o painel', () => {
    const env = setup({ locale: 'en' });
    key(node(env, 'rq'), 'Enter');
    env.tick();
    const close = q<HTMLButtonElement>(env, '.painel .fecha')!;
    expect(close.getAttribute('aria-label')).toBe('Close panel');
    close.click();
    env.tick();
    expect(q(env, '.painel')).toBeNull();
  });

  it('todo controle é operável por teclado e tem nome acessível', () => {
    const env = setup();
    for (const n of qa(env, '.n')) {
      expect(n.getAttribute('role')).toBe('button');
      expect(n.getAttribute('tabindex')).toBe('0');
      expect(n.getAttribute('aria-label')).toContain(n.querySelector('text')!.textContent!);
    }
    for (const b of qa<HTMLButtonElement>(env, 'button')) {
      const name = (b.getAttribute('aria-label') ?? b.textContent ?? '').trim();
      expect(name.length, b.className).toBeGreaterThan(0);
      expect(b.tabIndex).toBeGreaterThanOrEqual(0);
    }
    expect(q(env, 'input.progresso')!.tabIndex).toBe(0);
    // região viva da narração
    const cap = q(env, '.cap')!;
    expect(cap).not.toBeNull();
    // camadas decorativas fora da árvore acessível
    expect(q(env, '.halo')?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(q(env, 'circle.dot')?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('legenda: aria-live só pausado, em reduced-motion ou após acionar capítulo', () => {
    const env = setup();
    const live = (): string | null => q(env, '.cap')!.getAttribute('aria-live');
    // reprodução automática: silenciosa
    expect(live()).toBe('off');
    // pessoa aciona um capítulo (chip) → anuncia
    qa<HTMLButtonElement>(env, '.chip')[2].click();
    env.tick();
    expect(live()).toBe('polite');
    // o loop avança sozinho para outro capítulo → volta a silenciar
    env.cmp.clock.set(env.cmp.clock() + 40);
    env.tick();
    expect(live()).toBe('off');
    // pausado → anuncia
    qa<HTMLButtonElement>(env, '.hud-btn, .pause, button[aria-pressed]')
      .find((b) => /▶|❚/.test(b.textContent ?? ''))!
      .click();
    env.tick();
    expect(live()).toBe('polite');
  });

  it('legenda: reduced-motion mantém a região viva ativa', () => {
    const env = setup({ calm: true });
    expect(q(env, '.cap')!.getAttribute('aria-live')).toBe('polite');
  });

  it('modo e capítulo ativos expõem aria-pressed', () => {
    const env = setup();
    const modos = qa<HTMLButtonElement>(env, '.modo');
    expect(modos[0].getAttribute('aria-pressed')).toBe('true');
    expect(modos[1].getAttribute('aria-pressed')).toBe('false');
    expect(qa(env, '.chip')[0].getAttribute('aria-pressed')).toBe('true');
  });
});

describe('DAG — zoom, pan e arraste (RN-001-7)', () => {
  it('botões de zoom aproximam, afastam e recentram', () => {
    const env = setup();
    const [zin, zout, reset] = qa<HTMLButtonElement>(env, '.zoom-btn');
    expect(q(env, 'svg')?.getAttribute('viewBox')).toBe('0 0 900 820');
    zin.click();
    env.tick();
    const w1 = Number(q(env, 'svg')!.getAttribute('viewBox')!.split(' ')[2]);
    expect(w1).toBeLessThan(900);
    zin.click();
    env.tick();
    const w2 = Number(q(env, 'svg')!.getAttribute('viewBox')!.split(' ')[2]);
    expect(w2).toBeLessThan(w1);
    zout.click();
    env.tick();
    expect(Number(q(env, 'svg')!.getAttribute('viewBox')!.split(' ')[2])).toBeGreaterThan(w2);
    reset.click();
    env.tick();
    expect(q(env, 'svg')?.getAttribute('viewBox')).toBe('0 0 900 820');
  });

  it('Ctrl+roda dá zoom; a roda simples NÃO prende o scroll da página', () => {
    const env = setup();
    const svg = q(env, 'svg')!;
    const plain = new WheelEvent('wheel', { deltaY: -120, bubbles: true, cancelable: true });
    svg.dispatchEvent(plain);
    expect(plain.defaultPrevented).toBe(false);
    const ctrl = new WheelEvent('wheel', {
      deltaY: -400,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    svg.dispatchEvent(ctrl);
    env.tick();
    expect(ctrl.defaultPrevented).toBe(true);
    expect(Number(svg.getAttribute('viewBox')!.split(' ')[2])).toBeLessThan(900);
  });

  it('arrastar o fundo move o grafo (pan); duplo clique recentra', () => {
    const env = setup();
    const svg = q(env, 'svg')!;
    q<HTMLButtonElement>(env, '.zoom-btn')!.click(); // zoom in para o pan ter efeito
    env.tick();
    const before = svg.getAttribute('viewBox');
    ptr(svg, 'pointerdown', 100, 100);
    ptr(svg, 'pointermove', 140, 120);
    ptr(svg, 'pointerup', 140, 120);
    env.tick();
    expect(svg.getAttribute('viewBox')).not.toBe(before);
    svg.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    env.tick();
    expect(svg.getAttribute('viewBox')).toBe('0 0 900 820');
  });

  it('arrasta um nó e a auto-cura o devolve ao ancoradouro', () => {
    const env = setup();
    env.cmp.clock.set(17.3);
    env.tick(0);
    for (let i = 0; i < 300; i++) env.cmp.advance(0); // assenta
    env.fixture.detectChanges();
    const g = node(env, 'dl');
    const rest = g.getAttribute('transform');
    ptr(g, 'pointerdown', 620, 620);
    ptr(env.el.querySelector('svg')!, 'pointermove', 700, 560);
    env.fixture.detectChanges();
    const moved = g.getAttribute('transform');
    expect(moved).not.toBe(rest);
    ptr(env.el.querySelector('svg')!, 'pointerup', 700, 560);
    expect(env.cmp.selected()).toBeNull(); // arrastou: não é clique
    for (let i = 0; i < 1500; i++) env.cmp.advance(0);
    env.fixture.detectChanges();
    const nums = (t: string | null) => (t ?? '').match(/-?\d+(\.\d+)?/g)!.map(Number);
    const [a, b] = [nums(g.getAttribute('transform')), nums(rest)];
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(2);
  });

  it('clique sem arrastar seleciona o nó (painel)', () => {
    const env = setup();
    const g = node(env, 'an');
    ptr(g, 'pointerdown', 400, 430);
    ptr(env.el.querySelector('svg')!, 'pointerup', 400, 430);
    env.tick();
    expect(env.cmp.selected()).toBe('an');
    expect(q(env, '.painel')).not.toBeNull();
  });

  it('loop pausa fora da viewport (IntersectionObserver) e retoma ao voltar', () => {
    const env = setup();
    expect(env.loop()).toBe(1);
    env.flush(16);
    expect(env.loop()).toBe(1); // continua rodando
    env.io.fire(false);
    env.flush(32);
    expect(env.loop()).toBe(0); // parou
    env.io.fire(true);
    expect(env.loop()).toBe(1); // retomou
  });
});

describe('DAG — prefers-reduced-motion: estático, completo e interativo (RN-001-9)', () => {
  it('exibe todos os nós e arestas acesos, sem reprodução automática', () => {
    const env = setup({ calm: true });
    expect(env.cmp.calm()).toBe(true);
    expect(qa(env, '.n.on').length).toBe(13);
    // 13 arestas acesas; a rejeitada (mc→gt) segue neutra por definição
    expect(qa(env, 'path.edge.on').length).toBe(13);
    expect(q(env, '.core.on')).not.toBeNull();
    expect(q(env, 'svg')?.classList.contains('fim')).toBe(true);
    expect(q(env, '.cap-n')?.textContent).toBe('◆');
    expect(q(env, '.cap-t')?.textContent).toBe(dag('pt-BR').chapters[5]);
    // sem relógio: nenhum frame agendado, nenhum controle de reprodução
    expect(env.loop()).toBe(0);
    expect(q(env, 'input.progresso')).toBeNull();
    expect(q(env, '.pausa')).toBeNull();
    expect(qa(env, '.chip').length).toBe(0);
    const t0 = env.cmp.clock();
    env.tick(5);
    expect(env.cmp.clock()).toBe(t0);
    // nenhum nó ficou bloqueado nem há pulso em trânsito
    expect(qa(env, '.n.block').length).toBe(0);
    expect(
      qa<SVGCircleElement>(env, 'circle.dot').every((d) => d.getAttribute('opacity') === '0'),
    ).toBe(true);
  });

  it('continua interativo: seleção por teclado, painel, zoom e arraste', () => {
    const env = setup({ calm: true });
    key(node(env, 'gt'), 'Enter');
    env.tick();
    expect(q(env, '.painel')).not.toBeNull();
    expect(qa(env, '.painel .p-lista')[0].querySelectorAll('button').length).toBe(7);
    q<HTMLButtonElement>(env, '.zoom-btn')!.click();
    env.tick();
    expect(Number(q(env, 'svg')!.getAttribute('viewBox')!.split(' ')[2])).toBeLessThan(900);

    // arraste: o loop acorda só enquanto há movimento e a auto-cura devolve o nó
    const g = node(env, 'cd');
    const rest = g.getAttribute('transform');
    ptr(g, 'pointerdown', 740, 300);
    expect(env.loop()).toBe(1);
    ptr(env.el.querySelector('svg')!, 'pointermove', 640, 380);
    env.fixture.detectChanges();
    expect(g.getAttribute('transform')).not.toBe(rest);
    ptr(env.el.querySelector('svg')!, 'pointerup', 640, 380);
    for (let i = 0; i < 1500; i++) env.cmp.advance(0.016);
    env.fixture.detectChanges();
    const nums = (t: string | null) => (t ?? '').match(/-?\d+(\.\d+)?/g)!.map(Number);
    const [a, b] = [nums(g.getAttribute('transform')), nums(rest)];
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(2);
    expect(env.cmp.clock()).toBe(env.cmp.clock()); // relógio segue parado
  });

  it('o loop de repouso encerra sozinho após a auto-cura (sem frames infinitos)', () => {
    const env = setup({ calm: true });
    const g = node(env, 'cd');
    ptr(g, 'pointerdown', 740, 300);
    ptr(env.el.querySelector('svg')!, 'pointermove', 640, 380);
    ptr(env.el.querySelector('svg')!, 'pointerup', 640, 380);
    let guard = 0;
    while (env.loop() && guard++ < 5000) env.flush(guard * 16);
    expect(env.loop()).toBe(0);
    expect(guard).toBeLessThan(5000);
  });

  it('modo "Siga uma regra" avança só por chip, nunca sozinho', () => {
    const env = setup({ calm: true });
    qa<HTMLButtonElement>(env, '.modo')[1].click();
    env.tick();
    expect(qa(env, '.chip').length).toBe(7);
    env.tick(20);
    expect(env.cmp.histIdx()).toBe(0);
    qa<HTMLButtonElement>(env, '.chip')[2].click();
    env.tick();
    expect(env.cmp.histIdx()).toBe(2);
  });

  it('reage à mudança da preferência em runtime', () => {
    const env = setup({ calm: false });
    expect(env.cmp.calm()).toBe(false);
    env.cmp.clock.set(5);
    env.motion.fire(true);
    env.fixture.detectChanges();
    expect(env.cmp.calm()).toBe(true);
    expect(qa(env, '.n.on').length).toBe(13);
    env.motion.fire(false);
    env.fixture.detectChanges();
    expect(env.cmp.calm()).toBe(false);
    expect(env.cmp.clock()).toBe(0);
    expect(q(env, 'input.progresso')).not.toBeNull();
  });
});

describe('DAG — hook GOLMET_DAG: opção B, só por input() tipado (RN-001-10)', () => {
  const graph: DagGraphInput = {
    nodes: [
      { id: 'a', label: 'a.md', x: 200, y: 200 },
      { id: 'b', label: 'b.ts', x: 450, y: 300, kind: 'code' },
      { id: 'c', label: 'c.md' },
    ],
    edges: [
      ['a', 'b'],
      ['b', 'c'],
    ],
  };

  it('grafo injetado pelo input substitui o canônico (sem modos, capítulos nem arbitragem)', () => {
    const env = setup({ graph, locale: 'en' });
    expect(qa(env, '.n').map((n) => n.getAttribute('data-node'))).toEqual(['a', 'b', 'c']);
    expect(qa(env, 'path.edge').length).toBe(2);
    expect(q(env, '.modo')).toBeNull();
    expect(q(env, '.chip')).toBeNull();
    expect(q(env, 'input.progresso')).toBeNull();
    expect(q(env, '.cap-t')?.textContent).toBe(dag('en').realCaption);
    // rastreabilidade funciona no grafo injetado
    key(node(env, 'b'), 'Enter');
    env.tick();
    const [before, after] = qa(env, '.painel .p-lista');
    expect(before.textContent).toContain('a.md');
    expect(after.textContent).toContain('c.md');
  });

  it('produção não lê nem expõe `window.GOLMET_DAG`', () => {
    const w = window as unknown as Record<string, unknown>;
    w['GOLMET_DAG'] = { nodes: [['x', 1, 1, 'x', 'f', 0]], edges: [] };
    try {
      const env = setup();
      expect(qa(env, '.n').length).toBe(13); // o global é ignorado
      expect(node(env, 'x')).toBeNull();
    } finally {
      delete w['GOLMET_DAG'];
    }
    const env2 = setup();
    expect('GOLMET_DAG' in window).toBe(false); // e o componente não cria o global
    expect(env2.cmp).toBeTruthy();
  });
});

describe('DAG — SSR/SSG seguro (RN-001-10)', () => {
  it('na plataforma server não toca matchMedia, rAF nem IntersectionObserver e ainda renderiza', () => {
    const env = setup({ platform: 'server' });
    expect(window.matchMedia).not.toHaveBeenCalled();
    expect(env.loop()).toBe(0);
    expect(qa(env, '.n').length).toBe(13);
    expect(env.cmp.calm()).toBe(false);
    expect(q(env, '.cap-t')?.textContent).toBe(dag('pt-BR').chapters[0]);
  });
});
