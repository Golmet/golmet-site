import {
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
  afterNextRender,
  signal,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, first, map, startWith } from 'rxjs';

import { COPY, Locale } from './shared/copy/copy';
import { LangService, LOCALES } from './shared/i18n/lang';
// Shell da única app (RN-016-2): header com marca, seletor de idioma (RN-011-3)
// e nav, outlet, footer rico (CR-004). Detecção inicial no boot (RN-011-2).
// Poses da coreografia por placa (29/11/2026 — redesenho estrutural),
// ordem [a, b, c, d] = os 4 quadrantes diagonais da pedra:
// SPREAD = chegada da montagem: os pedaços CAEM no lugar vindos de cima
// (gravidade, coerente com a queda da quebra), tombando.
const SPREAD: ReadonlyArray<{ x: number; y: number; r: number }> = [
  { x: 14, y: -52, r: -35 },
  { x: 18, y: -56, r: 40 },
  { x: -16, y: -54, r: -38 },
  { x: -14, y: -50, r: 34 },
];

// Níveis da luz (.gm-glow): o pico NÃO pode ser 1 — a pedra viraria uma
// bola dourada com rachaduras pretas (inverso da leitura desejada). As
// rochas dominam; a luz é fundo.
const GLOW_REST = 0.24;
const GLOW_PEAK = 0.68;

// QUEDA (gravidade): cada placa se desprende pela própria diagonal com um
// empurrão curto e depois CAI — a aceleração vertical (power3.in) faz o
// papel da gravidade. "dx" é o empurrão horizontal inicial (inércia da
// fratura), "rot" o tombo enquanto cai. Sem explosão radial.
const FALL: ReadonlyArray<{ dx: number; drop: number; rot: number }> = [
  { dx: 16, drop: 150, rot: 55 },
  { dx: 20, drop: 128, rot: -48 },
  { dx: -15, drop: 140, rot: 44 },
  { dx: -19, drop: 158, rot: -58 },
];

// Escala das placas: SEALED = vão-filete no repouso (a luz aparece como
// um traço fino entre as placas, legível em 58px); OPEN = vão aberto
// (voo/fratura) — a luz do .gm-glow escapa por ali.
const SCALE_SEALED = 0.95;
const SCALE_OPEN = 0.66;

@Component({
  imports: [RouterLink, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App implements OnDestroy {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly lang = inject(LangService);
  protected readonly locales = LOCALES;

  /** Estado lógico do botão "voltar ao topo" - aparece após ~480px. */
  protected readonly showTop = signal(false);

  /** Header sticky: classe .gm-scrolled para o fundo translúcido. */
  private syncHeader(): void {
    this.host.nativeElement
      .querySelector('.gm-header')
      ?.classList.toggle('gm-scrolled', window.scrollY > 8);
  }

  /** A coreografia visual é da timeline GSAP (app.scss só posiciona). */
  private breakTl: gsap.core.Timeline | null = null;
  private assembleTl: gsap.core.Timeline | null = null;
  private readonly onScroll = (): void => {
    this.syncHeader();
    this.syncTopButton();
  };

  /** Locale da rota ativa — reativo à navegação (RN-011). */
  protected readonly activeLocale = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.lang.activeLocale()),
    ),
    { initialValue: this.lang.activeLocale() },
  );

  constructor() {
    // RN-011-2 — detecção DEPOIS da navegação inicial resolver (deep links
    // preservados; o prerender nunca redireciona — browser only no service).
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd), first())
      .subscribe(() => this.lang.detectAndRedirect());

    // Scroll listener browser-only (SSR/prerender não tem janela).
    // runOutsideAngular (29/11/2026): o Zone.js intercepta requestAnimationFrame
    // por padrão — cada tick do GSAP disparava change detection completo, o
    // lag-smoothing interno do GSAP detectava os frames caros e desacelerava
    // o próprio relógio da timeline (nunca convergia). O listener é
    // REGISTRADO fora da zona — o Zone.js replaya o callback na mesma zona
    // de registro, então a timeline inteira (criada dentro de onScroll) tica
    // sem disparar CD a cada frame.
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      // Header sticky: estado correto já no load (refresh no meio da página)
      this.syncHeader();
      const btn = this.topBtn();
      if (!btn) return;
      this.ngZone.runOutsideAngular(() => {
        // Lag smoothing OFF: para uma transição decorativa <1s, "pular"
        // direto ao estado final após um gap de frame é melhor que o
        // clamp padrão (que distorce a timeline inteira sob frames
        // irregulares — ex.: automação sem vsync real).
        gsap.ticker.lagSmoothing(0);
        window.addEventListener('scroll', this.onScroll, { passive: true });
        // Estado inicial oculto — o CSS já esconde pré-hidratação; gsap assume.
        gsap.set(btn, { autoAlpha: 0, pointerEvents: 'none' });
        gsap.set(btn.querySelectorAll('.gm-plate'), { scale: SCALE_SEALED });
        gsap.set(btn.querySelector('.gm-glow'), { opacity: GLOW_REST });
      });
    });
  }

  private topBtn(): HTMLElement | null {
    return this.host.nativeElement.querySelector<HTMLElement>('.gm-top-btn');
  }

  private killTimelines(): void {
    this.breakTl?.kill();
    this.breakTl = null;
    this.assembleTl?.kill();
    this.assembleTl = null;
  }

  /** Estado instantâneo (movimento reduzido): sem coreografia. */
  private setInstant(btn: HTMLElement, visible: boolean): void {
    this.killTimelines();
    this.showTop.set(visible);
    gsap.set(btn, { autoAlpha: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none' });
    gsap.set(btn.querySelectorAll('.gm-plate'), { x: 0, y: 0, rotation: 0, scale: SCALE_SEALED, autoAlpha: visible ? 1 : 0 });
    gsap.set(btn.querySelector('.gm-glow'), { opacity: visible ? GLOW_REST : 0 });
  }

  /** Sincroniza o botão com a posição da rolagem (limiar ~480px). */
  private syncTopButton(): void {
    const btn = this.topBtn();
    if (!btn) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldShow = window.scrollY > 480;

    if (reduce) {
      this.setInstant(btn, shouldShow);
      return;
    }

    if (shouldShow) {
      // Rolou para baixo no meio de uma quebra? O guardião remonta.
      if (this.breakTl?.isActive()) this.breakTl.kill();
      if (!this.assembleTl?.isActive() && !this.showTop()) this.playAssemble(btn);
      return;
    }

    if (this.showTop() && !(this.breakTl?.isActive())) this.playBreak(btn);
  }

  /** Entrada: as placas chegam de baixo com a luz no pico e selam o vão. */
  private playAssemble(btn: HTMLElement): void {
    this.breakTl?.kill();
    this.showTop.set(true);
    const plates = btn.querySelectorAll('.gm-plate');
    const glow = btn.querySelector('.gm-glow');
    const chevron = btn.querySelector('.gm-chevron');
    this.assembleTl = gsap
      .timeline()
      .set(btn, { autoAlpha: 1, pointerEvents: 'auto', scale: 1 }, 0)
      .set(glow, { opacity: GLOW_REST }, 0)
      // Os pedaços CAEM no lugar vindos de cima (gravidade) e quicam ao
      // assentar — vão aberto, peças ainda soltas, a luz escapa pelas juntas.
      .fromTo(
        plates,
        {
          x: (i: number) => SPREAD[i].x,
          y: (i: number) => SPREAD[i].y,
          rotation: (i: number) => SPREAD[i].r,
          scale: SCALE_OPEN,
          // A quebra sai com autoAlpha:0 (visibility:hidden inline) — sem
          // isto as placas remontavam no lugar, mas invisíveis.
          autoAlpha: 1,
        },
        {
          x: 0,
          y: 0,
          rotation: 0,
          duration: 0.5,
          ease: 'bounce.out',
          stagger: 0.045,
        },
        0,
      )
      // A luz sobe ao pico durante a queda (chunks ainda incandescentes)
      .to(glow, { opacity: GLOW_PEAK, duration: 0.18, ease: 'power1.out' }, 0.04)
      // SELA: o vão fecha e a luz esfria para o ember dormente
      .to(plates, { scale: SCALE_SEALED, duration: 0.42, ease: 'power2.out' }, 0.4)
      .to(glow, { opacity: GLOW_REST, duration: 0.5, ease: 'power2.out' }, 0.42)
      // O chevron só acende depois de selado
      .fromTo(chevron, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0.64);
  }

  /** Saída: antecipação → o vão ESTALA com a luz no pico (crack) → HOLD
   * (a pose quebrada fica visível) → as placas se desprendem e CAEM pela
   * gravidade → a luz apaga por último. */
  private playBreak(btn: HTMLElement): void {
    this.assembleTl?.kill();
    this.showTop.set(false);
    const plates = btn.querySelectorAll('.gm-plate');
    const glow = btn.querySelector('.gm-glow');
    const chevron = btn.querySelector('.gm-chevron');
    this.breakTl = gsap
      .timeline()
      .to(chevron, { autoAlpha: 0, duration: 0.06 }, 0)
      // Antecipação: pequeno aperto + a luz começa a esquentar
      .to(btn, { scale: 0.97, duration: 0.1, ease: 'power1.in' }, 0)
      .to(glow, { opacity: GLOW_REST + 0.16, duration: 0.1, ease: 'power1.in' }, 0)
      // O CRACK: o vão estala aberto, a luz explode no pico + tremor
      .to(plates, { scale: SCALE_OPEN, duration: 0.14, ease: 'power3.out' }, 0.1)
      .to(glow, { opacity: GLOW_PEAK, duration: 0.14, ease: 'power2.out' }, 0.1)
      .to(btn, { scale: 1, duration: 0.14, ease: 'power1.out' }, 0.1)
      .to(
        btn,
        {
          keyframes: [
            { x: -2, duration: 0.03 },
            { x: 2, duration: 0.03 },
            { x: -1.2, duration: 0.03 },
            { x: 0, duration: 0.03 },
          ],
        },
        0.1,
      )
      // HOLD: a pose quebrada fica visível — o frame que confirma a
      // fratura (faltava nas rodadas anteriores: tudo era borrão contínuo)
      .to(glow, { opacity: GLOW_PEAK - 0.08, duration: 0.16, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.26)
      // DESPRENDER: empurrão curto pela própria diagonal — a pedra abre e
      // os pedaços perdem o contato (inércia da fratura, não explosão).
      .to(
        plates,
        {
          x: (i: number) => FALL[i].dx * 0.45,
          y: (i: number) => FALL[i].drop * 0.08,
          rotation: (i: number) => FALL[i].rot * 0.12,
          duration: 0.12,
          ease: 'power2.out',
          stagger: 0.02,
        },
        0.44,
      )
      // CAIR: gravidade — aceleração vertical (power3.in), empurrão
      // horizontal constante e tombo. As placas somem enquanto caem.
      .to(
        plates,
        {
          x: (i: number) => FALL[i].dx,
          y: (i: number) => FALL[i].drop,
          rotation: (i: number) => FALL[i].rot,
          scale: SCALE_OPEN * 0.88,
          autoAlpha: 0,
          duration: 0.46,
          ease: 'power3.in',
          stagger: 0.03,
        },
        0.56,
      )
      // A luz apaga por último, quando os pedaços já caíram
      .to(glow, { opacity: 0, duration: 0.3, ease: 'power1.in' }, 0.66)
      // Garante o estado oculto final
      .set(btn, { autoAlpha: 0, pointerEvents: 'none' }, 1.1);
  }

  ngOnDestroy(): void {
    this.killTimelines();
    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener('scroll', this.onScroll);
    }
  }

  /** Voltar ao topo — suave, exceto com movimento reduzido. */
  protected toTop(): void {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }

  /** RN-011 — o link Docs da navbar preserva o locale ativo
   * (PT-BR → /docs/pt-br; EN → /docs). */
  protected docsLink(locale: Locale): string {
    return locale === 'pt-BR' ? '/docs/pt-br' : '/docs';
  }

  /** Copy do locale ativo — footer/notFound alternam com a rota (RN-011). */
  protected get copy() {
    return COPY[this.activeLocale()];
  }

  protected asLocale(code: string): Locale {
    return code as Locale;
  }
}
