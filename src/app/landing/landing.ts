import { AfterViewInit, Component, inject, NgZone, OnDestroy, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Terminal } from '../shared/terminal/terminal';
import { DagArtefatos } from './dag/dag';
import { COPY, Locale } from '../shared/copy/copy';

// RN-001 — landing promocional, conceito "mostra, não conta" (CR-004 v2):
// hero com stats reais + CTAs âncora → demo interativa (saída real clicável)
// → cenas dor→comando → engines → diferenciação → jornada de adoção → FAQ →
// CTA final como pergunta. Sem Arki no hero (CR-004 v2).
// RN-011 — copy pelo locale da rota (/ raiz EN, /pt-BR PT — ADR-009: fonte
// PT-BR). Metas/hreflang/lang ficam na GolmetTitleStrategy (RN-011-1).
@Component({
  imports: [RouterLink, Terminal, DagArtefatos],
  selector: 'app-landing',
  styleUrl: './landing.scss',
  templateUrl: './landing.html',
})
export class Landing implements AfterViewInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly zone = inject(NgZone);

  /** locale da rota ativa — / e /pt-BR usam o MESMO componente (RN-011-1). */
  protected readonly locale: Locale = (this.route.snapshot.data['locale'] ?? 'en') as Locale;
  protected readonly copy = COPY[this.locale].landing.hero;
  protected readonly demo = COPY[this.locale].landing.demo;
  protected readonly benefits = COPY[this.locale].landing.benefits;
  protected readonly tech = COPY[this.locale].landing.tech;
  protected readonly dag = COPY[this.locale].landing.dag;
  protected readonly engines = COPY[this.locale].landing.engines;
  protected readonly differentiation = COPY[this.locale].landing.differentiation;
  protected readonly journey = COPY[this.locale].landing.journey;
  protected readonly faq = COPY[this.locale].landing.faq;
  protected readonly ctas = COPY[this.locale].landing.ctas;
  protected readonly finalCta = COPY[this.locale].landing.finalCta;

  /** título do passo copiado (feedback "Copiado") — null quando nenhum */
  protected readonly copiedStep = signal<string | null>(null);

  protected copyStep(step: { title: string; command?: string }): void {
    if (!step.command) return;
    // Falha silenciosa (mesmo espírito da RN-021): sem erro visível ao visitante
    navigator.clipboard
      ?.writeText(step.command)
      .then(() => {
        this.copiedStep.set(step.title);
        setTimeout(() => this.copiedStep.set(null), 2000);
      })
      .catch(() => {});
  }

  /** Observador do reveal discreto (29/11/2026) — desconectado no destroy. */
  private revealObserver?: IntersectionObserver;

  /**
   * Reveal: aplica o estado escondido SÓ no cliente após hidratar e revela
   * cada seção uma vez ao entrar na viewport. Guardas: IntersectionObserver
   * ausente (ambientes de teste/legado) e SSR (ngAfterViewInit não roda no
   * servidor). Reduced motion NÃO é guard: o CSS troca o reveal para fade
   * sem transform (decisão do operador 07/12/2026).
   */
  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (targets.length === 0) return;

    this.zone.runOutsideAngular(() => {
      this.revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('gm-reveal-in');
            this.revealObserver?.unobserve(entry.target); // uma vez só
          }
        },
        // revela cedo o suficiente para o fade começar dentro da viewport
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      );
      targets.forEach((el) => {
        el.classList.add('gm-reveal-init');
        this.revealObserver?.observe(el);
      });
    });
  }

  ngOnDestroy(): void {
    this.revealObserver?.disconnect();
  }

  /** Divide uma string com crases em segmentos texto/código — o que está
   * entre crases renderiza como código inline (29/11/2026). */
  protected codeSegments(text: string): ReadonlyArray<{ code: boolean; v: string }> {
    return text.split('`').map((v, i) => ({ code: i % 2 === 1, v }));
  }
}
