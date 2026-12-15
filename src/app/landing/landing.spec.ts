import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideRouter } from '@angular/router';

import { Landing } from './landing';
import { COPY } from '../shared/copy/copy';
import { CLI_VERSION, CLI_COMMANDS, CLI_ENGINES } from '../shared/cli-version.generated';

// RN-001-1 — conceito "mostra, não conta" (CR-004 v2): hero com stats reais,
// demo interativa de saída real, cenas dor→comando, jornada em 3 trilhas.
// Sem Arki no hero. RN-011 — locale da rota: default EN (raiz); PT-BR via data.
describe('Landing — conceito mostra, não conta (RN-001-1)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Landing],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('hero: headline com apelo + Arki + stats reais + comando primário', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    // mascote de volta na dobra (pedido do operador)
    const img = compiled.querySelector<HTMLImageElement>('.gm-hero-arki');
    expect(img).not.toBeNull();
    expect(img!.getAttribute('src')).toContain('arki-hero.webp');
    expect(img!.getAttribute('loading')).toBe('eager');
    // headline em ouro, sem badge de release na dobra
    expect(compiled.querySelector('.gm-hero-badge')).toBeNull();
    expect(compiled.querySelector('.gm-gold')?.textContent).toContain('GOLMET');
    // stats reais, nada de ROI inventado
    const stats = compiled.querySelectorAll('.gm-stat');
    expect(stats.length).toBe(4);
    expect(compiled.textContent).toContain(CLI_COMMANDS);
    expect(compiled.textContent).toContain('AI engines supported');
    // CTAs do hero: comando copiável primário + GitHub secundário; sem npm
    const install = compiled.querySelector('.gm-install-block .gm-install-command');
    expect(install?.textContent).toContain('npm i -g golmet-cli');
    const heroCopy = compiled.querySelector<HTMLButtonElement>('.gm-install-block .gm-install-copy');
    expect(heroCopy?.textContent).toContain('Copy');
    const anchors = compiled.querySelectorAll<HTMLAnchorElement>('.gm-hero-actions a');
    expect(anchors.length).toBe(1);
    expect(anchors[0].href).toContain('github.com/Golmet');
    expect(compiled.querySelector('.gm-hero-actions a[href*="npmjs"]')).toBeNull();
  });

  it('hero vivo: camadas decorativas fora da árvore acessível e valores estáticos', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    // o img da Arki segue acessível (o aria-hidden é POR camada decorativa,
    // nunca no stage que a contém — o leitor de tela continua lendo o alt)
    const img = compiled.querySelector('.gm-hero-arki');
    expect(img?.getAttribute('aria-hidden')).toBeNull();

    // glow + pulso da joia: aria-hidden direto; brasas: cobertas pela
    // camada ancestral aria-hidden (o atributo não precisa se repetir)
    const decor = compiled.querySelectorAll('.gm-arki-glow, .gm-gem-pulse');
    expect(decor.length).toBe(2);
    decor.forEach((el) => expect(el.getAttribute('aria-hidden')).toBe('true'));

    // 8 brasas com valores escritos à mão (sem Math.random na renderização):
    // atrasos distintos, 4 shapes de janela visível, todas dentro da camada
    // aria-hidden que as esconde do leitor de tela
    const embers = compiled.querySelectorAll<HTMLElement>('.gm-ember');
    expect(embers.length).toBe(8);
    embers.forEach((el) => {
      expect(el.closest('.gm-ember-layer')?.getAttribute('aria-hidden')).toBe('true');
    });
    const delays = Array.from(embers).map((el) => el.style.getPropertyValue('--delay'));
    expect(new Set(delays).size).toBe(8);
    const names = Array.from(embers).map((el) => el.style.getPropertyValue('--kf'));
    expect(new Set(names).size).toBe(4); // 4 shapes de janela visível (dur/20)

    // H1 em três tempos: cena, punch e marca em span próprio —
    // a entrada só da segunda não muda o texto acessível do h1
    expect(compiled.querySelector('.gm-title-follow')?.textContent?.length).toBeGreaterThan(0);
    expect(compiled.querySelector('.gm-punch')?.textContent?.length).toBeGreaterThan(0);
    expect(compiled.querySelector('.gm-gold')?.textContent?.length).toBeGreaterThan(0);
  });

  it('trilha "Testar hoje" absorve o quickstart: 3 passos com descrição e selo de versão', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    // card isolado "Como começar" não existe mais
    expect(compiled.querySelector('.gm-quickstart')).toBeNull();
    // trilha 1: 3 passos (install, init, validate — o status saiu: o
    // validate já mostra o resultado) com descrição curta
    const firstTrackSteps = compiled.querySelectorAll('.gm-track:first-of-type .gm-track-cmd');
    expect(firstTrackSteps.length).toBe(3);
    expect(firstTrackSteps[0]?.textContent).toContain('npm i -g golmet-cli');
    expect(compiled.querySelectorAll('.gm-track:first-of-type .gm-track-step-desc').length).toBe(3);
    // selo de versão migrou para o cabeçalho da trilha
    expect(compiled.querySelector('.gm-track .gm-badge')?.textContent).toContain(`v${CLI_VERSION}`);
    // selo da camada experimental na trilha "Adotar no produto"
    expect(compiled.querySelectorAll('.gm-track')[1]?.querySelector('.gm-badge')?.textContent).toContain('Experimental');
    // comandos nas trilhas são conteúdo — sem botão de copiar
    expect(compiled.querySelectorAll('.gm-track .gm-copy').length).toBe(0);
  });

  it('os comandos da trilha 1 estão contidos na demo interativa (mesma ordem)', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const guideCommands = Array.from(compiled.querySelectorAll('.gm-track:first-of-type .gm-track-cmd')).map(
      (el) => el.textContent?.replace('❯ ', '').trim(),
    );
    const demoButtons = Array.from(compiled.querySelectorAll('.gm-term-step-cmd')).map(
      (el) => el.textContent?.trim(),
    );
    // a trilha 1 não tem o status (saiu no ajuste de contagem 3/3/3), mas
    // os comandos que restaram aparecem na demo na mesma ordem
    expect(demoButtons).toEqual(['npm i -g golmet-cli', 'golmet init nome-produto', 'golmet status', 'golmet validate']);
    expect(guideCommands).toEqual(['npm i -g golmet-cli', 'golmet init nome-produto', 'golmet validate']);
  });

  it('demo interativa: revela a saída real passo a passo e permite recomeçar', async () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    // estado inicial: vazio, aguardando o 1º clique (manual — 27/11/2026)
    expect(compiled.textContent).not.toContain('golmet version v1.7.4');
    expect(compiled.querySelector('.gm-t-idle')).not.toBeNull();
    const buttons = compiled.querySelectorAll<HTMLButtonElement>('.gm-term-step');
    expect(buttons.length).toBe(4);
    expect(buttons[0].disabled).toBeFalsy();
    expect(buttons[1].disabled).toBeTruthy();

    // passo 1 revela a captura real (install + version)
    buttons[0].click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(compiled.textContent).toContain('golmet version v1.7.4');
    // saída do validate ainda oculta
    expect(compiled.textContent).not.toContain('Feature ancorada em PEND');

    // roda o restante na ordem — validação com drift e fix aparecem
    const clickStep = async (i: number) => {
      (fixture.nativeElement.querySelectorAll('.gm-term-step')[i] as HTMLButtonElement).click();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    await clickStep(1);
    await clickStep(2);
    await clickStep(3);
    expect(compiled.textContent).toContain('Feature ancorada em PEND');
    expect(compiled.textContent).toContain('fix:');

    // reset volta ao estado inicial vazio
    compiled.querySelector<HTMLButtonElement>('.gm-term-reset')?.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(compiled.textContent).not.toContain('golmet version v1.7.4');
    expect(buttons[0].disabled).toBeFalsy();
  });

  it('tecnico: card por camada (nome uppercase, sem descricao), setas e evidencia', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    // 3 camadas, só o nome em uppercase no card (papel removido — veto do
    // operador 03/12/2026); descrição na coluna da direita
    const names = Array.from(compiled.querySelectorAll('.gm-tech-layer-name')).map((el) => el.textContent?.trim());
    expect(names).toEqual(['Methodology', 'CLI', 'Agentic Workflow']);
    expect(compiled.querySelectorAll('.gm-tech-layer-role').length).toBe(0);
    const text = Array.from(compiled.querySelectorAll('.gm-tech-text'))
      .map((el) => el.textContent)
      .join(' ');
    expect(compiled.querySelectorAll('.gm-tech-text').length).toBe(3);
    // descrição FORA do card, na coluna da direita (veto do operador)
    expect(compiled.querySelectorAll('.gm-tech-layer .gm-tech-text').length).toBe(0);
    expect(text).toContain('Lives in your git');
    expect(text).toContain('validates the Methodology');
    expect(text).toContain('guided by the gm-* skills');

    // setas com semântica do árbitro + bloco de evidência com divergência
    const section = compiled.querySelector('.gm-tech')!.textContent ?? '';
    expect(section).toContain('Ten verification gates (H1 through H10)');
    expect(section).toContain('the agent runs under them');
    expect(section).toContain('[src/pedido.ts:42 @a3f9c1]');
    expect(section).toContain('x diverges');
    expect(section).toContain('file, line and hash');

    // técnico vem DEPOIS dos benefícios (convence primeiro, explica depois)
    const order = compiled
      .querySelector('.gm-benefits')!
      .compareDocumentPosition(compiled.querySelector('.gm-tech')!);
    expect(!!(order & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
  });

  it('benefícios: simples, direto, limpo, antes do Como começar', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    // 10 motivos, cada um com título e uma linha de explicação
    expect(compiled.querySelectorAll('.gm-benefit').length).toBe(10);
    expect(compiled.querySelectorAll('.gm-benefit-title').length).toBe(10);
    expect(compiled.textContent).toContain('What GOLMET solves');
    expect(compiled.textContent).toContain('Requirements organized and versioned');
    expect(compiled.textContent).toContain('Legacy systems stop being a black box');
    // a transformação vem ANTES da jornada — o visitante sabe o que ganha antes de agir
    const order = compiled
      .querySelector('.gm-benefits')!
      .compareDocumentPosition(compiled.querySelector('.gm-journey')!);
    expect(!!(order & Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
    // comando não lançado não aparece (ex.: golmet contribute — v1+)
    expect(compiled.textContent).not.toContain('golmet contribute');
  });

  it('engines nomeados no meio da página (7 chips) + diferenciação com 3 itens', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('.gm-engine-chip').length).toBe(Number(CLI_ENGINES));
    expect(compiled.querySelector('.gm-engine-chip')?.textContent).toContain('OpenCode');
    expect(compiled.querySelectorAll('.gm-diff-item').length).toBe(3);
    expect(compiled.querySelector('.gm-diff-item')?.textContent).toContain('Markdown in your git');
    // link "Detalhes na documentação" substituiu o parágrafo under-the-hood
    expect(compiled.querySelector('.gm-diff-docs')?.textContent).toContain('Details in the docs');
    expect(compiled.querySelector('.gm-under-the-hood')).toBeNull();
  });

  it('jornada: 3 trilhas com passos reais e links para a documentação', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const tracks = compiled.querySelectorAll('.gm-track');
    expect(tracks.length).toBe(3);
    const links = compiled.querySelectorAll<HTMLAnchorElement>('.gm-track-link');
    const expected = ['/docs/getting-started-5-minutes', '/docs/concepts/reverse', '/docs/concepts/organization'];
    links.forEach((link, i) => {
      expect(link.getAttribute('href')).toBe(expected[i]);
    });
    // trilhas começam com o mesmo comando real
    expect(compiled.textContent).toContain('npm i -g golmet-cli');
    // trilha 2: 3 comandos com descrição (3.2); validate com a descrição nova (3.3)
    const track2Descs = compiled.querySelectorAll('.gm-track:nth-of-type(2) .gm-track-step-desc');
    expect(track2Descs.length).toBe(3);
    expect(track2Descs[2]?.textContent).toContain('Validates structure: every rule has an owner');
  });

  it('FAQ responde as objeções antes do CTA final (13 perguntas)', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const items = compiled.querySelectorAll('.gm-faq-item');
    expect(items.length).toBe(13);
    expect(items[0].querySelector('summary')).not.toBeNull();
    // primeira objeção (LLM/API) e última pergunta prática (uninstall)
    expect(compiled.textContent).toContain(COPY.en.landing.faq.items[0].question);
    expect(compiled.textContent).toContain(COPY.en.landing.faq.items[12].question);
  });

  it('CTA final como pergunta + link externo + comando copiável', async () => {
    const written: string[] = [];
    const clipboard = { writeText: async (text: string) => void written.push(text) };
    Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });

    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.gm-final-cta h2')?.textContent).toContain('Tired of docs');
    const finalCtas = compiled.querySelectorAll<HTMLAnchorElement>('.gm-final-actions .gm-cta');
    expect(finalCtas.length).toBe(1);
    expect(finalCtas[0].href).toContain('github.com/Golmet');

    // copiar o comando do CTA final com feedback "Copiado"
    const finalCopy = compiled.querySelector<HTMLButtonElement>('.gm-install-block .gm-install-copy');
    finalCopy?.click();
    await fixture.whenStable();
    expect(written).toContain('npm i -g golmet-cli');
    expect(finalCopy?.textContent).toContain(COPY.en.landing.ctas.copied);
  });

  it('CR-006: coerência de lançamento — sem pré-lançamento, jargão de fase ou prova social inventada', () => {
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).not.toContain('Pré-lançamento');
    expect(compiled.textContent).not.toContain('pré-lançamento');
    expect(compiled.textContent).not.toContain('fase F2');
    expect(compiled.textContent).not.toContain('estrelas');
    expect(compiled.querySelector('.gm-install-command')?.textContent).toContain('npm i -g golmet-cli');
  });

  it('RN-011: locale pt-BR pela rota — fonte PT-BR da landing (ADR-009)', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [Landing],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { locale: 'pt-BR' } } } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.gm-hero h1')?.textContent).toContain('Enquanto você lê isso, alguém entregou uma sprint inteira sozinho');
    expect(compiled.textContent).toContain('comandos lançados');
    expect(compiled.querySelector('.gm-track .gm-badge')?.textContent).toContain(`v${CLI_VERSION}`);
    // trilha 1 com docs localizadas
    const links = compiled.querySelectorAll<HTMLAnchorElement>('.gm-track-link');
    expect(links[0].getAttribute('href')).toBe('/docs/pt-br/getting-started-5-minutes');
  });
});

// CR-007 / RN-001-10/12 — seção "DAG de artefatos" (ADR-016): entre gm-tech e
// gm-demo, carregada com @defer (on viewport) e altura reservada, copy i18n,
// sem prova social. O @defer roda em modo manual: o placeholder é o estado
// pré-renderizado (SSG); o teste completa o bloco como o viewport faria.
describe('Landing — seção DAG de artefatos (CR-007)', () => {
  function create(locale?: 'pt-BR') {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [Landing],
      providers: [
        provideRouter([]),
        ...(locale ? [{ provide: ActivatedRoute, useValue: { snapshot: { data: { locale } } } }] : []),
      ],
      deferBlockBehavior: DeferBlockBehavior.Manual,
    });
    const fixture = TestBed.createComponent(Landing);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('a seção fica ENTRE gm-tech e gm-demo, sem alterar a cena de evidência de gm-tech', () => {
    const { el } = create();
    const tech = el.querySelector('.gm-tech')!;
    const dag = el.querySelector('.gm-dag')!;
    const demo = el.querySelector('.gm-demo')!;
    expect(tech.nextElementSibling).toBe(dag);
    expect(dag.nextElementSibling).toBe(demo);
    // a cena de evidência de gm-tech segue intacta (ADR-016: o DAG complementa)
    expect(tech.querySelector('.gm-tech-evidence-line')?.textContent).toContain('[src/pedido.ts:42 @a3f9c1]');
    expect(tech.querySelector('.gm-tech-evidence-drift-verdict')?.textContent).toContain('x diverges');
  });

  it('pré-render: título, texto e placeholder com altura reservada (sem layout shift)', () => {
    const { el } = create();
    const dag = el.querySelector('.gm-dag')!;
    expect(dag.querySelector('h2')?.textContent).toContain(COPY.en.landing.dag.heading);
    expect(dag.querySelector('.gm-section-note')?.textContent).toContain(COPY.en.landing.dag.intro);
    // grafo ainda NÃO carregado; placeholder reserva modos + palco + HUD
    expect(dag.querySelector('app-dag-artefatos')).toBeNull();
    const ph = dag.querySelector('.gm-dag-placeholder');
    expect(ph?.getAttribute('aria-hidden')).toBe('true');
    expect(ph?.querySelectorAll('.gm-dag-ph-modes, .gm-dag-ph-stage, .gm-dag-ph-hud').length).toBe(3);
    expect(dag.hasAttribute('data-reveal')).toBe(true);
  });

  it('@defer: o componente só entra ao completar o bloco (viewport) e substitui o placeholder', async () => {
    const { fixture, el } = create();
    const blocks = await fixture.getDeferBlocks();
    expect(blocks.length).toBe(1);
    await blocks[0].render(DeferBlockState.Complete);
    fixture.detectChanges();
    const dag = el.querySelector('.gm-dag')!;
    expect(dag.querySelector('.gm-dag-placeholder')).toBeNull();
    expect(dag.querySelectorAll('app-dag-artefatos .n').length).toBe(13);
    // continua entre gm-tech e gm-demo depois de carregar
    expect(el.querySelector('.gm-tech')!.nextElementSibling).toBe(dag);
  });

  it('i18n: EN na raiz, PT-BR pela rota — o grafo recebe o locale da landing', async () => {
    const en = create();
    await (await en.fixture.getDeferBlocks())[0].render(DeferBlockState.Complete);
    en.fixture.detectChanges();
    expect(en.el.querySelector('.gm-dag h2')?.textContent).toContain('From requirement to code');
    expect(en.el.querySelector('.gm-dag [data-node="cd"]')?.textContent).toContain('source code');

    const pt = create('pt-BR');
    await (await pt.fixture.getDeferBlocks())[0].render(DeferBlockState.Complete);
    pt.fixture.detectChanges();
    expect(pt.el.querySelector('.gm-dag h2')?.textContent).toContain(COPY['pt-BR'].landing.dag.heading);
    expect(pt.el.querySelector('.gm-dag .gm-dag-note')?.textContent).toContain('ilustrativos');
    expect(pt.el.querySelector('.gm-dag [data-node="cd"]')?.textContent).toContain('código-fonte');
    expect(pt.el.querySelector('.gm-dag .cap-t')?.textContent).toBe(COPY['pt-BR'].landing.dag.chapters[0]);
  });

  it('RN-006: sem prova social; exemplos ilustrativos distintos dos de gm-tech', async () => {
    const { fixture, el } = create();
    await (await fixture.getDeferBlocks())[0].render(DeferBlockState.Complete);
    fixture.detectChanges();
    const text = el.querySelector('.gm-dag')!.textContent ?? '';
    expect(text).not.toMatch(/stars?\b|estrelas?|testimonial|depoimento|case study|customers? (use|trust)/i);
    expect(text).toContain('Illustrative examples');
    expect(text).not.toContain('pedido.ts');
    expect(text).not.toContain('a3f9c1');
  });

  it('RN-001-12: a seção não cria botões copiáveis nem links externos novos', async () => {
    const { fixture, el } = create();
    await (await fixture.getDeferBlocks())[0].render(DeferBlockState.Complete);
    fixture.detectChanges();
    // contagem de botões copiáveis da landing inalterada (hero + CTA final)
    expect(el.querySelectorAll('.gm-install-copy').length).toBe(2);
    expect(el.querySelectorAll('.gm-dag .gm-install-copy').length).toBe(0);
    const dag = el.querySelector('.gm-dag')!;
    expect(dag.querySelectorAll('a[href], iframe, img, script, link').length).toBe(0);
    expect(dag.innerHTML).not.toMatch(/https?:\/\//);
  });
});
