// RN-014-3 / RN-011-5 / CR-005 — copy por locale no tom "Guardião Estoico" (RN-015).
//
// ADR-009/RN-013 — assimetria de fonte por superfície:
//   landing  → PT-BR é a FONTE canônica (EN derivado e revisado)
//   docs     → EN é a fonte (derivada do repo golmet-cli via pipeline RN-007)
// Mudança nessa estratégia exige CR (ADR-009). Consumidores pegam o tree pelo
// locale da rota (RN-011) — nenhum copy inline em componente.
//
// A versão do kit exibida no site NÃO é hardcoded: tools/fetch-cli-version.mjs
// captura do registry npm no build e gera ../cli-version.generated.ts.
//
// Regras da voz: frases curtas, zero hype, sempre cita evidência.
// Arki NUNCA é retratado criando conteúdo — só diagnostica, cita
// evidência e bloqueia.

import { CLI_VERSION, CLI_COMMANDS, CLI_ENGINES, CLI_ENGINE_LIST } from '../cli-version.generated';

export type Locale = 'en' | 'pt-BR';

export interface QuickstartStep {
  readonly title: string;
  /** comando copiável — passos narrados (ações) não o têm */
  readonly command?: string;
  readonly text: string;
}

export interface ProblemCard {
  readonly title: string;
  readonly text: string;
}

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface CopyTree {
  readonly landing: {
    readonly hero: {
      readonly titleLead: string;
      readonly punch: string;
      readonly brand: string;
      readonly sub: string;
      readonly install: { readonly command: string };
      readonly stats: readonly { readonly value: string; readonly label: string }[];
    };
    readonly demo: {
      readonly heading: string;
      readonly done: string;
    };
    readonly tech: {
      readonly heading: string;
      readonly arrows: readonly { readonly text: string; readonly code: string }[];
      readonly layers: readonly {
        readonly name: string;
        readonly text: string;
      }[];
      readonly evidence: {
        readonly tag: string;
        readonly line: string;
        readonly drift: string;
        readonly verdict: string;
        readonly caption: string;
        readonly captionCode: string;
        readonly captionTail: string;
      };
    };
    // CR-007 / RN-001-6 — seção "DAG de artefatos entre as camadas"
    readonly dag: {
      readonly heading: string;
      readonly intro: string;
      readonly note: string;
      readonly graphLabel: string;
      readonly core: string;
      readonly verdict: string;
      readonly realCaption: string;
      readonly rings: readonly { readonly title: string; readonly lines: readonly string[] }[];
      /** rótulo e descrição por id de nó — chaves = ids do grafo canônico (dag.model.ts) */
      readonly nodes: Readonly<Record<string, { readonly label: string; readonly desc: string }>>;
      /** 5 capítulos + o final (grafo completo) */
      readonly chapters: readonly string[];
      /** modo "Siga uma regra": 7 estações, na ordem de HISTORY_NODES */
      readonly history: readonly {
        readonly title: string;
        readonly source: string;
        readonly snippet: string;
      }[];
      readonly modes: { readonly label: string; readonly map: string; readonly follow: string };
      readonly hud: {
        readonly group: string;
        readonly chapterAria: string;
        readonly finalAria: string;
        readonly stepAria: string;
        readonly play: string;
        readonly pause: string;
        readonly scrubber: string;
      };
      readonly zoom: {
        readonly label: string;
        readonly in: string;
        readonly out: string;
        readonly reset: string;
      };
      readonly panel: {
        readonly label: string;
        readonly close: string;
        readonly before: string;
        readonly after: string;
        readonly origin: string;
        readonly end: string;
        readonly nodeHint: string;
        readonly kind: { readonly file: string; readonly code: string; readonly step: string };
      };
    };
    readonly benefits: {
      readonly heading: string;
      readonly items: readonly { readonly title: string; readonly text: string }[];
    };
    readonly engines: {
      readonly label: string;
      readonly apoio: string;
      readonly engines: readonly string[];
    };
    readonly differentiation: {
      readonly heading: string;
      readonly items: readonly { readonly title: string; readonly text: string }[];
      readonly docsLabel: string;
    };
    readonly journey: {
      readonly heading: string;
      readonly note: string;
      readonly badge: string;
      readonly badgeHref: string;
      readonly tracks: readonly {
        readonly title: string;
        readonly tagline: string;
        readonly steps: readonly { readonly command: string; readonly desc: string }[];
        readonly docPath: string;
        readonly docLabel: string;
        // Selo opcional por trilha (ex.: camada experimental)
        readonly badge?: string;
      }[];
    };
    readonly faq: {
      readonly heading: string;
      readonly items: readonly FaqItem[];
    };
    readonly ctas: { readonly github: string; readonly copy: string; readonly copied: string };
    readonly finalCta: {
      readonly heading: string;
      readonly text: string;
      readonly command: string;
      readonly release: string;
      readonly releaseHref: string;
    };
  };
  readonly portal: {
    readonly sidebarTitle: string;
    readonly searchPlaceholder: string;
    readonly notTranslated: string;
    readonly indexNote: string;
    readonly onThisPage: string;
    readonly prevLabel: string;
    readonly nextLabel: string;
    readonly editPage: string;
    readonly updatedAt: string;
  };
  readonly notFound: {
    readonly title: string;
    readonly message: string;
    readonly hint: string;
  };
  readonly topButton: {
    readonly label: string;
  };
  readonly footer: {
    readonly links: { readonly docs: string; readonly github: string; readonly npm: string };
    readonly license: string;
    readonly copyright: string;
  };
}

// ── pt-BR — FONTE da landing (ADR-009/RN-013) ───────────────────

const ptBR: CopyTree = {
  landing: {
    hero: {
      titleLead: 'Enquanto você lê isso, alguém entregou uma sprint inteira sozinho. Não foi talento.',
      punch: 'Foi',
      brand: 'Golmet.',
      sub:
        'Não foi sorte. Foi método: regras versionadas com dono, evidência de arquivo e hash em cada linha, e um validate que bloqueia divergência antes do deploy.',
      install: { command: 'npm i -g golmet-cli' },
      stats: [
        { value: CLI_COMMANDS, label: 'comandos lançados' },
        { value: CLI_ENGINES, label: 'Engines de IA suportados' },
        { value: '0', label: 'dependências de runtime' },
        { value: 'MIT', label: 'licença aberta, custo zero' },
      ],
    },
    demo: {
      heading: 'O que você vai ver no terminal',
      done: 'No terminal acima, um dev criou a primeira feature com a referência ao código errada. O validate pegou na hora. Na sua máquina, os comandos respondem igual.',
    },
    tech: {
      heading: 'Como o Golmet faz tudo isso?',
      arrows: [
        { text: 'define as regras', code: 'golmet validate' },
        { text: 'o agente executa sob elas', code: '' },
      ],
      layers: [
        {
          name: 'Metodologia',
          text:
            'A especificação do projeto: arquivos markdown com estados, transições e responsável por cada regra. Mora no seu git.',
        },
        {
          name: 'CLI',
          text:
            'Um binário determinístico — mesmo veredito para a mesma entrada — que valida a Metodologia e confere cada regra contra o código. Dez portões de verificação (H1 a H10) bloqueiam o avanço se algo divergir.',
        },
        {
          name: 'Workflow Agêntico',
          text:
            'O seu agente de IA (Claude Code, Cursor, OpenCode...) programa sob esse contrato, guiado pelas habilidades gm-*, as instruções que ele lê antes de agir.',
        },
      ],
      evidence: {
        tag: 'evidência · CLI',
        line: '[src/pedido.ts:42 @a3f9c1]',
        drift: '→ código mudou → @7e21b0',
        verdict: 'x diverge',
        caption: 'Cada regra cita arquivo, linha e hash do código. Se o hash divergir, o',
        captionCode: 'golmet validate',
        captionTail: 'bloqueia a entrada no projeto.',
      },
    },
    // CR-007 / RN-001-6 — FONTE PT-BR (ADR-009/RN-013). Exemplos ilustrativos:
    // arquivo e hash DISTINTOS dos da cena de evidência de `tech` (ADR-016).
    dag: {
      heading: 'Do requisito ao código, cada artefato rastreável',
      intro:
        'Cada documento nasce de outro e alimenta o próximo. Clique num artefato para ver o que precisa existir antes dele e o que depende dele depois — e veja o validate bloquear o que diverge.',
      note: 'Exemplos ilustrativos, sem dados de clientes.',
      graphLabel:
        'Grafo dirigido de artefatos sobre três camadas: CLI, Workflow Agêntico e Metodologia. Cada artefato é um botão; ao escolher um, o painel lista o que vem antes e o que vem depois dele.',
      core: 'GOLMET',
      verdict: 'x diverge',
      realCaption: 'Grafo do módulo: cada artefato rastreável até a origem.',
      rings: [
        { title: 'CLI', lines: ['binário determinístico', 'valida e bloqueia'] },
        { title: 'Workflow Agêntico', lines: ['skills gm-* produzem', 'e executam sob o contrato'] },
        { title: 'Metodologia', lines: ['markdown no seu git'] },
      ],
      nodes: {
        ch: { label: 'PROJECT_CHARTER.md', desc: 'O contrato do projeto — modos, idioma, limites.' },
        rq: { label: 'REQUIREMENTS.md · RNs', desc: 'Regras de negócio confirmadas — o vocabulário da verdade.' },
        cr: { label: 'CHANGE_REQUESTS.md', desc: 'Mudança solicitada em requisito já confirmado.' },
        an: { label: 'analysis/ · specs/', desc: 'Análise funcional e especificação técnica por regra.' },
        dc: { label: 'DECISIONS.md', desc: 'Decisões formais com rastreabilidade RN/PEND.' },
        dl: { label: 'delivery/Feature.md', desc: 'A feature aprovada para implementação (RN-âncora).' },
        cd: { label: 'código-fonte', desc: 'O código produzido pelo agente sob o contrato.' },
        ev: { label: '[arquivo:linha @hash]', desc: 'Evidência: arquivo, linha e hash citados pela regra.' },
        mc: { label: 'MCP · gm_*', desc: 'Skills e tools MCP que o agente executa.' },
        gt: { label: 'golmet validate · H1–H10', desc: 'Os portões H1–H10 que bloqueiam divergência.' },
        ix: { label: 'golmet.index.json', desc: 'Índice do workspace — estados e léxicos compostos.' },
        tr: { label: 'TRACEABILITY.md', desc: 'Matriz de rastreabilidade RN → documento downstream.' },
        pk: { label: 'pack de conhecimento', desc: 'Conhecimento acumulado entre projetos.' },
      },
      chapters: [
        'Requisitos nascem da primeira conversa — charter, regras e mudanças no seu git.',
        'Tradução técnica — as regras viram especificação, decisões e tasks.',
        'Execução sob contrato — o agente escreve código e evidência arquivo a arquivo.',
        'Arbitragem — o validate bloqueia o que diverge e libera o que traz evidência.',
        'Acúmulo — a rastreabilidade fecha e o conhecimento vira pack.',
        'O grafo completo: cada artefato rastreável até a origem.',
      ],
      history: [
        {
          title: 'A regra nasce',
          source: 'REQUIREMENTS.md',
          snippet: 'RN-009 — Reembolso acima de R$ 500 exige aprovação do financeiro.',
        },
        {
          title: 'A regra vira especificação',
          source: 'analysis/RN-009',
          snippet:
            'ReembolsoService.solicitar() → se valor > 500 → status = AGUARDA_FINANCEIRO (transição aprovada com o cliente).',
        },
        {
          title: 'A regra vira task',
          source: 'delivery/Feature.md',
          snippet: 'RN-009-M1 — implementar a transição de status + teste de borda (valor exatamente 500).',
        },
        {
          title: 'O agente escreve o código',
          source: 'reembolso.ts',
          snippet: 'if (reembolso.valor > 500) reembolso.status = "AGUARDA_FINANCEIRO";',
        },
        {
          title: 'O código assina a regra',
          source: 'evidência',
          snippet: '[src/reembolso.ts:87 @c41d7e] — citada dentro da RN-009.',
        },
        {
          title: 'O validate arbitra',
          source: 'golmet validate · H1–H10',
          snippet: 'H4 ✓ RN-009 confere com reembolso.ts:87 @c41d7e — nada divergiu.',
        },
        {
          title: 'A trilha fecha',
          source: 'TRACEABILITY.md',
          snippet: 'RN-009 → reembolso.ts:87 @c41d7e ✓ — rastreável da conversa ao código.',
        },
      ],
      modes: { label: 'Modo de exibição', map: 'Mapa do sistema', follow: 'Siga uma regra' },
      hud: {
        group: 'Capítulos da narração',
        chapterAria: 'Capítulo {n} de {total}',
        finalAria: 'Grafo completo',
        stepAria: 'Estação {n} de {total}',
        play: 'Retomar a narração',
        pause: 'Pausar a narração',
        scrubber: 'Linha do tempo da narração',
      },
      zoom: { label: 'Zoom do grafo', in: 'Aproximar', out: 'Afastar', reset: 'Recentrar o grafo' },
      panel: {
        label: 'Rastreabilidade de {name}',
        close: 'Fechar painel',
        before: 'antes — o que precisa existir',
        after: 'depois — o que usa isto',
        origin: '— origem (nada antes)',
        end: '— fim da cadeia (nada depois)',
        nodeHint: 'Enter abre a rastreabilidade.',
        kind: { file: 'arquivo', code: 'código', step: 'etapa' },
      },
    },
    benefits: {
      heading: 'O que o Golmet resolve',
      items: [
        {
          title: 'Requisitos organizados e versionados',
          text: 'Cada requisito do produto fica documentado no projeto, com responsável, situação atual e o histórico completo de mudanças. Nada entra no desenvolvimento sem aprovação.',
        },
        {
          title: 'Da ideia à especificação técnica em minutos',
          text: 'Descreva o que precisa ser feito em linguagem simples. A IA transforma essa descrição em análise funcional, análise técnica, modelo de dados e tarefas detalhadas. O time revisa e aprova tudo antes de programar.',
        },
        {
          title: 'A IA programa dentro das regras do projeto',
          text: 'Antes de escrever qualquer código, o agente lê as regras versionadas do negócio. O resultado é o que foi combinado, não o que ele achou.',
        },
        {
          title: 'Todo código é conferido antes de entrar no projeto',
          text: 'Quando o código fica pronto, o Golmet o compara com a especificação aprovada e mostra qualquer divergência. Erro de interpretação não chega ao time.',
        },
        {
          title: 'Documentos para a IA e documentos para pessoas',
          text: 'O Golmet separa os dois mundos. Os documentos de trabalho ficam no formato que a máquina entende. Os de leitura são escritos para pessoas, com uma camada de linguística que estuda como humanos leem e compreendem. O resultado: leitura clara, sem excesso.',
        },
        {
          title: 'O conhecimento não fica preso em quem escreveu',
          text: 'Cada regra e cada decisão do produto fica documentada junto ao código. Quem chega depois entende o que foi feito e por quê, sem precisar procurar a pessoa que fez.',
        },
        {
          title: 'Desenvolvedor novo produzindo em minutos',
          text: 'Quem chega clona o projeto e roda o doctor. O comando confere a instalação, aponta o que falta e mostra como resolver.',
        },
        {
          title: 'O próximo passo sempre claro',
          text: 'Sem saber por onde começar? O Golmet analisa o projeto inteiro e ordena o que fazer por prioridade.',
        },
        {
          title: 'Banco de dados sem surpresas',
          text: 'Mudou o banco? Essa mudança fica registrada em arquivos chamados migrations. O Golmet compara as migrations com o modelo documentado e aponta diferenças antes de virar incidente em produção.',
        },
        {
          title: 'Sistema legado deixa de ser uma caixa preta',
          text: 'O Golmet lê o código que já existe e mostra as regras de negócio escondidas nele, cada uma com o arquivo e a linha. Você confirma o que é verdade, e o time segue com uma base que todo mundo entende. (Camada experimental, em melhoria contínua.)',
        },
      ],
    },
    engines: {
      label: 'Funciona com o seu agente',
      apoio: 'Os requisitos ficam no seu git. Troque de engine sem migrar nada.',
      engines: CLI_ENGINE_LIST,
    },
    differentiation: {
      heading: 'Por que a documentação continua viva',
      items: [
        {
          title: 'Markdown no seu git',
          text: 'Requisitos são arquivos simples que qualquer agente de IA lê. Sem formato proprietário, sem prender você a uma ferramenta.',
        },
        {
          title: 'Evidência que a máquina confere',
          text: 'Cada regra cita `[caminho:linha @hash]` e a conexão entre docs e código é verificada por máquina.',
        },
        {
          title: 'O Golmet é o árbitro',
          text: 'Um binário determinístico valida estados e evidência. A verdade não depende só do prompt.',
        },
      ],
      docsLabel: 'Detalhes na documentação →',
    },
    journey: {
      heading: 'Sua jornada com o Golmet',
      note: 'Três trilhas. Todas partem da mesma instalação.',
      badge: `v${CLI_VERSION}`,
      badgeHref: `https://github.com/Golmet/golmet-cli/releases/tag/v${CLI_VERSION}`,
      tracks: [
        {
          title: 'Testar hoje',
          tagline: 'De zero a workspace rodando em 5 minutos.',
          steps: [
            {
              command: 'npm i -g golmet-cli',
              desc: 'Baixa e instala o programa no seu computador, direto do npm.',
            },
            {
              command: 'golmet init nome-produto',
              desc: 'Cria a pasta do seu produto com requisitos e decisões já estruturados.',
            },
            {
              command: 'golmet validate',
              desc: 'Valida a estrutura: cada regra com dono, estado e evidência.',
            },
          ],
          docPath: '/docs/pt-br/getting-started-5-minutes',
          docLabel: 'Guia de 5 minutos →',
        },
        {
          title: 'Adotar no produto',
          badge: 'Em experimentação',
          tagline: 'Repo existente? O Golmet lê o código e propõe as regras, e você confirma o que é verdade.',
          steps: [
            {
              command: 'golmet doctor',
              desc: 'Confere a instalação e aponta o que falta.',
            },
            {
              command: 'golmet adopt .',
              desc: 'Mapeia as regras de negócio escondidas no código atual.',
            },
            {
              command: 'golmet validate',
              desc: 'Valida a estrutura: cada regra com dono, estado e evidência.',
            },
          ],
          docPath: '/docs/pt-br/concepts/reverse',
          docLabel: 'Do legado à Metodologia →',
        },
        {
          title: 'Escala para o time',
          tagline: 'Onboarding do segundo dev sem manual, com clone, doctor e pack.',
          steps: [
            {
              command: 'git clone <org-repo>',
              desc: 'Herda o kit do Golmet e os requisitos versionados ao clonar o repositório da organização.',
            },
            {
              command: 'golmet doctor',
              desc: 'Confere a instalação e aponta o que falta.',
            },
            {
              command: 'golmet pack add <org-repo>',
              desc: 'Sincroniza e aplica o pack da organização — o pacote de conhecimento do time — no engine.',
            },
          ],
          docPath: '/docs/pt-br/concepts/organization',
          docLabel: 'Checklist do time →',
        },
      ],
    },
    faq: {
      heading: 'Perguntas diretas',
      items: [
        {
          question: 'Precisa de LLM ou API paga?',
          answer:
            'Não. O Golmet é um programa determinístico que valida o projeto e confere a documentação contra o código. A validação é da máquina, não de um modelo de linguagem. ' +
            'O julgamento agêntico usa o engine que você já tem.',
        },
        {
          question: 'E se eu trocar de engine?',
          answer:
            'A verdade vive em markdown no seu git, não no engine. OpenCode, Claude Code, Cursor ' +
            'e os outros apenas leem os mesmos arquivos.',
        },
        {
          question: 'O que é o MCP server do Golmet?',
          answer:
            'Tools MCP que o seu agente chama direto: status do workspace, próximo passo do projeto, validação, lint e até o grafo de conhecimento. O `golmet mcp` registra o catálogo completo no seu engine — 15 tools prontas.',
        },
        {
          question: 'Quanto custa?',
          answer: 'Nada. Licença MIT no GitHub, binário nativo no npm. Sem plano e sem cadastro.',
        },
        {
          question: 'E se a documentação divergir do código?',
          answer:
            'O validate bloqueia. Cada regra carrega dono, estado e evidência — `[arquivo:linha @hash]` — e exit ' +
            'diferente de zero trava o merge no CI. Divergência vira erro antes da produção, não nota de rodapé.',
        },
        {
          question: 'Funciona com projeto legado?',
          answer:
            'Sim, com transparência: a camada de engenharia reversa ainda está em experimentação, em melhoria contínua. ' +
            'Ela lê o código congelado e documenta o que ele é: modelos, contratos e regras, toda afirmação com evidência. ' +
            'O que existe entra como candidato a confirmar, nunca como palpite do modelo.',
        },
        {
          question: 'Como escala para o time?',
          answer:
            'O kit vive num repositório da organização: o dev #2 herda requisitos, normas e conhecimento ' +
            'acumulado ao clonar. Sem manual e sem ilhas — o que um projeto aprende, os outros herdam.',
        },
        {
          question: 'O que é um PACK?',
          answer:
            'O pacote de conhecimento da sua organização: padrões, métricas, nuances e até idiomas acumulados entre projetos. `golmet pack add` instala, `golmet pack update` atualiza — o que um time aprendeu, os outros herdam.',
        },
        {
          question: 'O que preciso ter instalado?',
          answer:
            'Node e npm. O `npm i -g golmet-cli` instala a CLI e o `golmet install` configura o engine, as ' +
            'habilidades e o catálogo de MCPs. O modo testado de ponta a ponta: OpenCode + perfil completo.',
        },
        {
          question: 'Preciso de algum serviço na nuvem?',
          answer:
            'Não. Tudo roda localmente — o Golmet instala as habilidades no seu engine e lê o seu projeto na ' +
            'sua máquina. Sem cadastro e sem serviço para manter.',
        },
        {
          question: 'O Golmet é internacional?',
          answer:
            'O catálogo oficial é canônico em inglês e o kit aceita locales extras fornecidos por packs — com engine de i18n completo (lint, status, diff, scaffold, config) e tools MCP gm_i18n_* para contribuir idiomas.',
        },
        {
          question: 'Como atualizo o Golmet?',
          answer:
            '`golmet upgrade` atualiza a instalação nativa do binário; no npm, `npm update -g golmet-cli`. Você ' +
            'atualiza quando quiser — nada automático.',
        },
        {
          question: 'Como desinstalo?',
          answer:
            '`golmet uninstall` remove por camadas, descobrindo o estado real do manifest e do engine. Tudo sai ' +
            'por padrão — menos o repositório do pack, que nunca é tocado.',
        },
      ],
    },
    ctas: {
      github: 'Ver no GitHub',
      copy: 'Copiar',
      copied: 'Copiado',
    },
    finalCta: {
      heading: 'Cansado de doc em que ninguém confia?',
      text: 'Um comando. Um workspace. A verdade versionada no seu git.',
      command: 'npm i -g golmet-cli',
      release: `v${CLI_VERSION} · Licença MIT`,
      releaseHref: `https://github.com/Golmet/golmet-cli/releases/tag/v${CLI_VERSION}`,
    },
  },
  portal: {
    sidebarTitle: 'Documentação',
    searchPlaceholder: 'Buscar na documentação…',
    notTranslated: 'Página não traduzida, exibindo a versão em inglês.',
    indexNote: 'Renderizada direto do repositório golmet-cli. Docs, releases e changelog.',
    onThisPage: 'Nesta página',
    prevLabel: '← Anterior',
    nextLabel: 'Próximo →',
    editPage: '✏️ Edite esta página no GitHub',
    updatedAt: 'Atualizado em:',
  },
  notFound: {
    title: 'Página não encontrada',
    message:
      'Este endereço não existe no site. O guardião só afirma o que cita evidência.',
    hint: 'Use a busca ou volte pelos caminhos abaixo.',
  },
  topButton: {
    label: 'Voltar ao topo',
  },
  footer: {
    links: {
      docs: '/docs/pt-br',
      github: 'https://github.com/Golmet/golmet-cli',
      npm: 'https://www.npmjs.com/package/golmet-cli',
    },
    license: 'Licença MIT',
    copyright: '© 2026 GOLMET',
  },
};

// ── en — derivado da fonte PT-BR (RN-011-5, revisão seguinte) ───

const en: CopyTree = {
  landing: {
    hero: {
      titleLead: 'While you read this, someone shipped an entire sprint alone. It was not talent.',
      punch: 'It was',
      brand: 'GOLMET.',
      sub:
        'Not luck. Method: versioned rules with an owner, file and hash evidence on every line, and a validate that blocks divergence before deploy.',
      install: { command: 'npm i -g golmet-cli' },
      stats: [
        { value: CLI_COMMANDS, label: 'commands shipped' },
        { value: CLI_ENGINES, label: 'AI engines supported' },
        { value: '0', label: 'runtime dependencies' },
        { value: 'MIT', label: 'open license, zero cost' },
      ],
    },
    demo: {
      heading: "What you'll see in your terminal",
      done: 'In the terminal above, a dev created the first feature with the wrong code reference. validate caught it instantly. On your machine, the commands behave the same.',
    },
    tech: {
      heading: 'How does GOLMET do all of this?',
      arrows: [
        { text: 'defines the rules', code: 'golmet validate' },
        { text: 'the agent runs under them', code: '' },
      ],
      layers: [
        {
          name: 'Methodology',
          text:
            "The project's specification: markdown files with states, transitions and an owner for every rule. Lives in your git.",
        },
        {
          name: 'CLI',
          text:
            'A deterministic binary — the same verdict for the same input — that validates the Methodology and checks every rule against the code. Ten verification gates (H1 through H10) block progress when anything diverges.',
        },
        {
          name: 'Agentic Workflow',
          text:
            'Your AI agent (Claude Code, Cursor, OpenCode...) writes code under this contract, guided by the gm-* skills, the instructions it reads before acting.',
        },
      ],
      evidence: {
        tag: 'evidence · CLI',
        line: '[src/pedido.ts:42 @a3f9c1]',
        drift: '→ code changed → @7e21b0',
        verdict: 'x diverges',
        caption: 'Every rule cites the file, line and hash of its code. If the hash diverges,',
        captionCode: 'golmet validate',
        captionTail: 'blocks it from entering the project.',
      },
    },
    // CR-007 / RN-001-6 — EN derivado da fonte PT-BR (RN-011/RN-013).
    dag: {
      heading: 'From requirement to code, every artifact traceable',
      intro:
        'Each document is born from another and feeds the next. Click an artifact to see what must exist before it and what depends on it after, and watch validate block whatever diverges.',
      note: 'Illustrative examples, no customer data.',
      graphLabel:
        'Directed graph of artifacts over three layers: CLI, Agentic Workflow and Methodology. Each artifact is a button; choosing one opens a panel listing what comes before and after it.',
      core: 'GOLMET',
      verdict: 'x diverges',
      realCaption: 'Module graph: every artifact traceable to its origin.',
      rings: [
        { title: 'CLI', lines: ['deterministic binary', 'validates and blocks'] },
        { title: 'Agentic Workflow', lines: ['gm-* skills write', 'and run under the contract'] },
        { title: 'Methodology', lines: ['markdown in your git'] },
      ],
      nodes: {
        ch: { label: 'PROJECT_CHARTER.md', desc: 'The project contract — modes, language, limits.' },
        rq: { label: 'REQUIREMENTS.md · RNs', desc: 'Confirmed business rules — the vocabulary of truth.' },
        cr: { label: 'CHANGE_REQUESTS.md', desc: 'A requested change to an already confirmed requirement.' },
        an: { label: 'analysis/ · specs/', desc: 'Functional analysis and technical specification per rule.' },
        dc: { label: 'DECISIONS.md', desc: 'Formal decisions traceable to RNs and open questions.' },
        dl: { label: 'delivery/Feature.md', desc: 'The feature approved for implementation (anchor RN).' },
        cd: { label: 'source code', desc: 'The code the agent produced under the contract.' },
        ev: { label: '[file:line @hash]', desc: 'Evidence: the file, line and hash a rule cites.' },
        mc: { label: 'MCP · gm_*', desc: 'Skills and MCP tools the agent runs.' },
        gt: { label: 'golmet validate · H1–H10', desc: 'The H1–H10 gates that block divergence.' },
        ix: { label: 'golmet.index.json', desc: 'Workspace index — states and composed lexicons.' },
        tr: { label: 'TRACEABILITY.md', desc: 'Traceability matrix from each RN to its downstream documents.' },
        pk: { label: 'knowledge pack', desc: 'Knowledge accumulated across projects.' },
      },
      chapters: [
        'Requirements start with the first conversation — charter, rules and changes in your git.',
        'Technical translation — rules become specification, decisions and tasks.',
        'Execution under contract — the agent writes code and evidence, file by file.',
        'Arbitration — validate blocks what diverges and releases what carries evidence.',
        'Accumulation — traceability closes and knowledge becomes a pack.',
        'The complete graph: every artifact traceable to its origin.',
      ],
      history: [
        {
          title: 'The rule is born',
          source: 'REQUIREMENTS.md',
          snippet: 'RN-009 — Refunds above $500 require finance approval.',
        },
        {
          title: 'The rule becomes a specification',
          source: 'analysis/RN-009',
          snippet:
            'ReembolsoService.solicitar() → if valor > 500 → status = AGUARDA_FINANCEIRO (transition approved with the client).',
        },
        {
          title: 'The rule becomes a task',
          source: 'delivery/Feature.md',
          snippet: 'RN-009-M1 — implement the status transition + edge-case test (amount exactly 500).',
        },
        {
          title: 'The agent writes the code',
          source: 'reembolso.ts',
          snippet: 'if (reembolso.valor > 500) reembolso.status = "AGUARDA_FINANCEIRO";',
        },
        {
          title: 'The code signs the rule',
          source: 'evidence',
          snippet: '[src/reembolso.ts:87 @c41d7e] — cited inside RN-009.',
        },
        {
          title: 'validate arbitrates',
          source: 'golmet validate · H1–H10',
          snippet: 'H4 ✓ RN-009 matches reembolso.ts:87 @c41d7e — nothing diverged.',
        },
        {
          title: 'The trail closes',
          source: 'TRACEABILITY.md',
          snippet: 'RN-009 → reembolso.ts:87 @c41d7e ✓ — traceable from the conversation to the code.',
        },
      ],
      modes: { label: 'Display mode', map: 'System map', follow: 'Follow a rule' },
      hud: {
        group: 'Narration chapters',
        chapterAria: 'Chapter {n} of {total}',
        finalAria: 'Complete graph',
        stepAria: 'Station {n} of {total}',
        play: 'Resume the narration',
        pause: 'Pause the narration',
        scrubber: 'Narration timeline',
      },
      zoom: { label: 'Graph zoom', in: 'Zoom in', out: 'Zoom out', reset: 'Recenter the graph' },
      panel: {
        label: 'Traceability of {name}',
        close: 'Close panel',
        before: 'before — what must exist',
        after: 'after — what uses this',
        origin: '— origin (nothing before)',
        end: '— end of the chain (nothing after)',
        nodeHint: 'Press Enter to open traceability.',
        kind: { file: 'file', code: 'code', step: 'step' },
      },
    },
    benefits: {
      heading: 'What GOLMET solves',
      items: [
        {
          title: 'Requirements organized and versioned',
          text: 'Every product requirement is documented in the project, with an owner, its current state and the full change history. Nothing enters development without approval.',
        },
        {
          title: 'Functional analysis, technical analysis and tasks generated by the AI',
          text: 'The AI turns every approved requirement into functional analysis, technical analysis, data model, API contracts and tasks with clear acceptance criteria. The team reviews and approves.',
        },
        {
          title: 'The AI programs within the project rules',
          text: 'Before writing any code, the agent reads the versioned business rules. The result is what was agreed, not what it guessed.',
        },
        {
          title: 'Nothing enters the project unchecked',
          text: 'When the code is done, GOLMET checks that every requirement was fulfilled. Whatever diverges is flagged before entering the project.',
        },
        {
          title: 'Documents for the AI and documents for people',
          text: 'GOLMET keeps the two worlds apart. Working documents stay in the format the machine understands. Reading documents are written for people, with a linguistics layer that studies how humans read and comprehend. The result: clear reading, no overload.',
        },
        {
          title: 'Knowledge is not trapped in whoever wrote it',
          text: 'Every rule and every decision of the product is documented next to the code. Whoever comes later understands what was done and why, without having to find the person who did it.',
        },
        {
          title: 'New developer productive in minutes',
          text: 'Whoever arrives clones the project and runs doctor. The command checks whether GOLMET is installed and configured correctly, points out what is missing and shows how to fix it.',
        },
        {
          title: 'The next action always by priority',
          text: 'When nobody knows where to start, the command analyzes every project document and orders what to do by priority.',
        },
        {
          title: 'Database aligned with the project',
          text: 'When someone changes the database, that change is recorded in files called migrations. GOLMET compares those migrations with the data model documented in the project and points out any difference before it becomes a production incident.',
        },
        {
          title: 'Legacy systems stop being a black box',
          text: 'GOLMET reads the existing code and surfaces the business rules hidden in it, each one with its file and line. You confirm what is true, and the team moves forward on a base everyone understands. (This layer is experimental and under active improvement.)',
        },
      ],
    },
    engines: {
      label: 'Works with your agent',
      apoio: 'Your requirements live in your git. Switch engines without migrating anything.',
      engines: CLI_ENGINE_LIST,
    },
    differentiation: {
      heading: 'Why the documentation stays alive',
      items: [
        {
          title: 'Markdown in your git',
          text: 'Requirements are plain files any AI agent can read. No proprietary format, nothing locking you to one tool.',
        },
        {
          title: 'Evidence the machine verifies',
          text: 'Every rule cites `[path:line @hash]`, and the machine verifies the connection between docs and code.',
        },
        {
          title: 'GOLMET is the arbiter',
          text: "A deterministic binary validates states and evidence. Truth doesn't depend on the prompt alone.",
        },
      ],
      docsLabel: 'Details in the docs →',
    },
    journey: {
      heading: 'Your GOLMET journey',
      note: 'Three tracks. All of them start from the same install.',
      badge: `v${CLI_VERSION}`,
      badgeHref: `https://github.com/Golmet/golmet-cli/releases/tag/v${CLI_VERSION}`,
      tracks: [
        {
          title: 'Try it today',
          tagline: 'From zero to a running workspace in 5 minutes.',
          steps: [
            {
              command: 'npm i -g golmet-cli',
              desc: 'Downloads and installs the program on your computer, straight from npm.',
            },
            {
              command: 'golmet init nome-produto',
              desc: 'Creates your product folder with requirements and decisions already structured.',
            },
            {
              command: 'golmet validate',
              desc: 'Validates structure: every rule has an owner, a state and evidence.',
            },
          ],
          docPath: '/docs/getting-started-5-minutes',
          docLabel: '5-minute guide →',
        },
        {
          title: 'Adopt it on your product',
          badge: 'Experimental',
          tagline: 'Existing repo? GOLMET reads the code and proposes the rules, and you confirm what is true.',
          steps: [
            {
              command: 'golmet doctor',
              desc: 'Checks the installation and points out what is missing.',
            },
            {
              command: 'golmet adopt .',
              desc: 'Maps the business rules hidden in your current code.',
            },
            {
              command: 'golmet validate',
              desc: 'Validates structure: every rule has an owner, a state and evidence.',
            },
          ],
          docPath: '/docs/concepts/reverse',
          docLabel: 'From legacy to Methodology →',
        },
        {
          title: 'Scale to the team',
          tagline: 'Second developer onboarding without a manual, with clone, doctor and pack.',
          steps: [
            {
              command: 'git clone <org-repo>',
              desc: 'Inherits the GOLMET kit and the versioned requirements when you clone the organization repository.',
            },
            {
              command: 'golmet doctor',
              desc: 'Checks the installation and points out what is missing.',
            },
            {
              command: 'golmet pack add <org-repo>',
              desc: "Syncs and applies the org pack — the team's knowledge package — to your engine.",
            },
          ],
          docPath: '/docs/concepts/organization',
          docLabel: 'Team checklist →',
        },
      ],
    },
    faq: {
      heading: 'Straight answers',
      items: [
        {
          question: 'Does it need an LLM or a paid API?',
          answer:
            'No. GOLMET is a deterministic program that validates the project and checks documentation against the code. The validation is made by the machine, not by a language model. ' +
            'The agentic judgment uses the engine you already have.',
        },
        {
          question: 'What if I switch engines?',
          answer:
            'The truth lives in markdown in your git, not in the engine. OpenCode, Claude Code, Cursor ' +
            'and the rest just read the same files.',
        },
        {
          question: 'What is the GOLMET MCP server?',
          answer:
            'MCP tools your agent calls directly: workspace status, the project next step, validation, project lint and even the knowledge graph. The `golmet mcp` command registers the full catalog in your engine - 15 tools ready.',
        },
        {
          question: 'How much does it cost?',
          answer: 'Nothing. MIT license on GitHub, native binary on npm. No plan and no signup.',
        },
        {
          question: 'What if the documentation diverges from the code?',
          answer:
            'validate blocks it. Every rule carries an owner, a state and evidence — `[file:line @hash]` — and a ' +
            'non-zero exit stops the merge in CI. Divergence becomes an error before production, not a footnote.',
        },
        {
          question: 'Does it work with a legacy project?',
          answer:
            'Yes, with transparency: the reverse engineering layer is still experimental, under continuous ' +
            'improvement. It reads the frozen code and documents what it IS: models, contracts and rules, ' +
            'every claim with evidence. What exists enters as a candidate to confirm, never as a model guess.',
        },
        {
          question: 'How does it scale to a team?',
          answer:
            'The kit lives in an organization repository: dev #2 inherits requirements, rules and accumulated ' +
            'knowledge by cloning. No manual and no islands — what one project learns, the others inherit.',
        },
        {
          question: 'What is a PACK?',
          answer:
            'Your organization\'s knowledge package: patterns, metrics, nuances and even languages accumulated across projects. `golmet pack add` installs it, `golmet pack update` refreshes it - what one team learned, the others inherit.',
        },
        {
          question: 'What do I need installed?',
          answer:
            'Node and npm. `npm i -g golmet-cli` installs the CLI and `golmet install` sets up the engine, ' +
            'skills and the MCP catalog. The end-to-end tested mode: OpenCode + full profile.',
        },
        {
          question: 'Do I need any cloud service?',
          answer:
            'No. Everything runs locally — GOLMET installs the skills into your engine and reads your project ' +
            'on your machine. No signup and no service to maintain.',
        },
        {
          question: 'Is GOLMET international?',
          answer:
            'The official catalog is canonically English and the kit accepts extra locales provided by packs - with a full i18n engine (lint, status, diff, scaffold, config) and gm_i18n_* MCP tools to contribute languages.',
        },
        {
          question: 'How do I update GOLMET?',
          answer:
            '`golmet upgrade` updates the native binary installation; on npm, `npm update -g golmet-cli`. You ' +
            'update when you want — nothing automatic.',
        },
        {
          question: 'How do I uninstall?',
          answer:
            '`golmet uninstall` removes layer by layer, discovering the real state from the manifest and engine ' +
            'config. Everything goes by default — except the pack repository, which is never touched.',
        },
      ],
    },
    ctas: {
      github: 'View on GitHub',
      copy: 'Copy',
      copied: 'Copied',
    },
    finalCta: {
      heading: 'Tired of docs nobody trusts?',
      text: 'One command. One workspace. Versioned truth in your git.',
      command: 'npm i -g golmet-cli',
      release: `v${CLI_VERSION} · MIT license`,
      releaseHref: `https://github.com/Golmet/golmet-cli/releases/tag/v${CLI_VERSION}`,
    },
  },
  portal: {
    sidebarTitle: 'Documentation',
    searchPlaceholder: 'Search the docs…',
    notTranslated: 'Page not translated, showing the English version.',
    indexNote: 'Rendered straight from the golmet-cli repository. Docs, releases and changelog.',
    onThisPage: 'On this page',
    prevLabel: '← Previous',
    nextLabel: 'Next →',
    editPage: '✏️ Edit this page on GitHub',
    updatedAt: 'Updated:',
  },
  notFound: {
    title: 'Page not found',
    message: "This address doesn't exist on the site. The guardian only states what cites evidence.",
    hint: 'Use the search or go back through the paths below.',
  },
  topButton: {
    label: 'Back to top',
  },
  footer: {
    links: {
      docs: '/docs',
      github: 'https://github.com/Golmet/golmet-cli',
      npm: 'https://www.npmjs.com/package/golmet-cli',
    },
    license: 'MIT License',
    copyright: '© 2026 GOLMET',
  },
};

export const COPY: Record<Locale, CopyTree> = { 'pt-BR': ptBR, en };
