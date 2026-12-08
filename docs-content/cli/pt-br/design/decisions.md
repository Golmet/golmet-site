# DECISIONS, os ADRs do Workflow Golmet

Este arquivo é o registro de Decisões Arquiteturais, os ADRs, do workflow Golmet. Um
ADR documenta o que foi decidido, por que foi decidido e quais consequências a
decisão traz. Consulte-o quando quiser entender o porquê de um desenho do workflow, e
não apenas o que ele faz hoje.

> Como este registro difere do WORKFLOW_IMPROVEMENTS.md. Aqui vivem as decisões de
> design, o porquê de escolhermos X em vez de Y. Lá vivem as correções, o que estava
> errado e como foi corrigido.

---

## ADR-001 — Arquitetura em Camadas: Primary → Subagent → Skill

- **Data:** 22/04/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** O OpenCode suporta primary agents, subagents e skills. Precisávamos de uma arquitetura com quatro qualidades. Delegação clara de responsabilidades. Permissões granulares. Reuso de conhecimento. E orquestração flexível.
- **Decisão:** Adotamos a hierarquia `Primary Agent → Subagent → Skill`.
  - **Primary Agent** (a Tríade Golmet, com `gm-req`, `gm-doc` e `gm-dev`). Persona ativa da sessão, permissão ampla, roteia para subagents.
  - **Subagent** (`@gm-intake-orchestrator`, `@gm-figma-orchestrator` e afins). Orquestrador de domínio, permissão escopada, invoca as skills do seu domínio.
  - **Skill** (`gm-requirements`, `gm-data-model` e afins). Conhecimento de referência, executável isoladamente, sem estado.
- **Alternativas avaliadas:**
  - _Skills diretas do primary_. Mais simples, mas sem permissões granulares e sem separação de responsabilidades.
  - _Subagents sem skills_. Auto-contidos, mas com conhecimento duplicado e difícil de manter.
  - _Microserviços_. Overkill para o contexto de config local, sem deploy.
- **Consequências:**
  - ✅ Permissões granulares por subagent, no menor privilégio
  - ✅ Reuso de skills entre subagents, como a `gm-task-spec` acessada por `@gm-quality-orchestrator` e `@gm-azure-orchestrator`
  - ✅ Separação clara entre orquestração (subagent) e execução (skill)
  - ❌ Complexidade inicial, com três camadas para entender
  - ❌ Necessidade de manter o ARCHITECTURE.md sincronizado

---

## ADR-002 — Prefixo `Golmet-` em Todos os Componentes

- **Data:** 22/04/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** O OpenCode permite nomes livres para skills e subagents. Precisávamos de uma convenção de nomenclatura com três efeitos. Identificar componentes Golmet instantaneamente. Evitar conflitos com skills de outros workflows. E facilitar buscas e referências.
- **Decisão:** Toda skill e subagent Golmet usa o prefixo `Golmet-` (por exemplo `gm-requirements` e `@gm-intake-orchestrator`). Primary agents seguem a Tríade Golmet (`gm-req`, `gm-doc`, `gm-dev`). Skills externas podem manter o prefixo próprio, como as skills de projeto da organização.
- **Alternativas avaliadas:**
  - _Prefixo `opencode-`_. Genérico demais, não identifica o domínio.
  - _Sem prefixo_. Conflitos com skills de outros workflows.
  - _Prefixo por domínio_ (`gm-intake-`, `gm-azure-`). Muitos prefixos, complexidade desnecessária.
- **Consequências:**
  - ✅ Identificação instantânea de componentes Golmet
  - ✅ Sem conflitos com outros workflows
  - ✅ Facilita buscas (`grep Golmet-`)
  - ❌ Nomes um pouco mais longos
  - ❌ Exigência de consistência, já quebrada uma vez (IMP-008)

---

## ADR-003 — IDs Estáveis e Imutáveis (RN-XXX, PEND-XXX)

- **Data:** 22/04/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Requisitos mudam ao longo do tempo. Precisávamos de um mecanismo de rastreabilidade que permitisse referenciar um requisito em múltiplos documentos, não quebrasse referências quando o requisito fosse renomeado e suportasse merge incremental.
- **Decisão:** IDs são atribuídos uma vez e nunca renumerados.
  - `RN-XXX` para regras de negócio (por exemplo `RN-001`)
  - `PEND-XXX` para pendências de esclarecimento (por exemplo `PEND-001`)
  - IDs removidos recebem a tag `[removido]` e mantêm o número (IMP-008)
- **Alternativas avaliadas:**
  - _IDs baseados em timestamp_. Difíceis de lembrar, sem legibilidade humana.
  - _IDs renumeráveis_. Quebram referências nos documentos downstream.
  - _UUIDs_. Overkill, difíceis de trabalhar manualmente.
- **Consequências:**
  - ✅ Referências estáveis entre documentos
  - ✅ Merge incremental funciona sem conflitos de numeração
  - ✅ Fácil de lembrar e referenciar em conversas
  - ❌ Lacunas na numeração, porque IDs removidos ficam como buracos
  - ❌ Necessidade de documentar a tag `[removido]` para IDs com relevância externa

---

## ADR-004 — DAG de Documentos com Validação de Integridade

- **Data:** 22/04/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Documentos de requisitos e arquitetura se referenciam mutuamente. Precisávamos de uma ordem de dependência clara, de detecção de artefatos órfãos ou desatualizados e de propagação de mudanças controlada.
- **Decisão:** Cada módulo segue um DAG (Directed Acyclic Graph).
  ```
  PROJECT_CHARTER → REQUIREMENTS → [DATA_MODEL, API_CONTRACTS, UI_SPEC, ARCHITECTURE, GLOSSARIES, ACCEPTANCE_CRITERIA] → [TEST_STRATEGY, TRACEABILITY, VALIDATION_REPORT, TASKS]
  ```
  A validação é feita pela `gm-validate`. A propagação fica com a `@gm-cr-propagation-guard`.
- **Alternativas avaliadas:**
  - _Documentos independentes_. Sem rastreabilidade, drift inevitável.
  - _Banco de dados relacional_. Overkill para markdown, perde o versionamento Git.
  - _Wikis com links_. Sem validação automática, dependem de disciplina humana.
- **Consequências:**
  - ✅ Rastreabilidade completa, da RN ao artefato downstream
  - ✅ Detecção automática de drift (PROPAGATION_STATUS.md)
  - ✅ Validação de integridade (VALIDATION_REPORT.md)
  - ❌ Complexidade do DAG, com 7 ou mais documentos por módulo
  - ❌ Necessidade de executar a `gm-validate` periodicamente

---

## ADR-005 — Auto-Update Manual (Sem Hook/Plugin)

- **Data:** 14/08/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** A config Golmet é um repo git (`<config-repo>`). Precisávamos de um mecanismo para atualizá-la sem destruir trabalho local.
- **Decisão:** O auto-update é manual e controlado, via skill `gm-self-update`.
  - Verifica o working tree antes do pull. Se estiver sujo, ABORTA
  - Usa `git pull --ff-only` (nunca merge automático)
  - Avisa para reiniciar o OpenCode, porque a config não é hot-reloaded
- **Alternativas avaliadas e rejeitadas:**
  - _Hook/plugin de auto-pull em session.created_. O pull não vale para a sessão em início, porque a config já foi carregada. Pode mesclar ou sobrescrever WIP em silêncio, e plugins não são versionados.
  - _Cron job_. Arriscado sobrescrever trabalho local, com complexidade de implementação.
  - _Watch file_. O OpenCode não suporta hot-reload de config.
- **Consequências:**
  - ✅ Nunca destrói trabalho local, pela trava de working tree
  - ✅ Controle total do operador, que decide quando atualizar
  - ✅ Simples de implementar, uma skill pura sem hooks
  - ❌ Requer ação manual, e o esquecimento deixa a config desatualizada
  - ❌ Requer reinício do OpenCode após a atualização

---

## ADR-006 — Publicação via Git Push (Sem CI/CD)

- **Data:** 18/08/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Melhorias aplicadas pela `@gm-workflow-improver` e pela `@gm-workflow-builder` ficavam presas na máquina local. Precisávamos de um mecanismo para publicar.
- **Decisão:** Publicação via skill `gm-self-publish`.
  - Commit atômico por tema (Conventional Commits)
  - Pull `--ff-only` antes do push (nunca force)
  - Gate de confirmação (nunca commit cego)
  - O escopo de versionamento cobre `agents/Golmet-*.md`, `skills/Golmet-*/SKILL.md`, `ARCHITECTURE-*.md` e `WORKFLOW_IMPROVEMENTS.md`
- **Alternativas avaliadas e rejeitadas:**
  - _CI/CD (Azure Pipelines)_. Complexo demais para config local, com overhead de manutenção.
  - _Sync automático_. Arriscado, pode publicar trabalho incompleto.
  - _Manual com git add, commit e push_. Sem gates de segurança, propenso a erros.
- **Consequências:**
  - ✅ Publicação segura com gates de confirmação
  - ✅ Histórico limpo, com commits atômicos
  - ✅ Compatível com a `gm-self-update` (mesmo repo, mesma branch)
  - ❌ Requer ação manual, o mesmo custo do update
  - ❌ Sem revisão de código, com push direto na master

---

## ADR-007 — Permissão Ampla para Primary Agents

- **Data:** 22/04/2026
- **Decisor:** Operador
- **Status:** Aceita (com ressalvas)
- **Contexto:** O OpenCode não suporta delegação de permissão do primary para o subagent no momento da invocação. Primary agents precisam coordenar subagents com permissões diferentes.
- **Decisão:** Primary agents (a Tríade Golmet, com `gm-req`, `gm-doc` e `gm-dev`) têm permissão ampla, cobrindo read, write, edit, bash e webfetch. Subagents têm permissão escopada, no menor privilégio. O blast-radius do primary é aceito como risco controlado.
- **Alternativas avaliadas:**
  - _Permissão escopada no primary_. O OpenCode não suporta delegação no momento da invocação.
  - _Subagents auto-contidos_. Perda de orquestração centralizada.
  - _Multi-primary_. Complexidade desnecessária para o contexto.
- **Consequências:**
  - ✅ Orquestração flexível, o primary coordena qualquer subagent
  - ✅ Funciona com a API atual do OpenCode
  - ❌ Blast-radius elevado, o primary pode editar qualquer coisa
  - ❌ Confiança no comportamento do primary, mitigada por convenções

---

## ADR-008 — Auto-Contidos vs. Orquestrados

- **Data:** 14/08/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Alguns subagents precisam apenas ler artefatos e gerar saída, sem invocar skills. Outros precisam orquestrar múltiplas skills.
- **Decisão:** Dois tipos de subagent.
  - **Auto-contidos** (`@gm-next`, `@gm-progress`, `@gm-cr-propagation-guard`). Leem artefatos diretamente, não invocam skills, são lightweight.
  - **Orquestrados** (`@gm-intake-orchestrator`, `@gm-azure-orchestrator` e afins). Invocam as skills do seu domínio, com lógica de roteamento.
- **Alternativas avaliadas:**
  - _Todos orquestrados_. Overhead desnecessário para subagents simples.
  - _Todos auto-contidos_. Perda de reuso de skills.
- **Consequências:**
  - ✅ Eficiência, os auto-contidos são rápidos
  - ✅ Reuso de skills, os orquestrados compartilham conhecimento
  - ✅ Flexibilidade, cada tipo para o seu caso de uso
  - ❌ Dois padrões para entender
  - ❌ Necessidade de classificar corretamente ao criar novos subagents

---

## ADR-009 — WORKFLOW_IMPROVEMENTS.md como Log Imutável

- **Data:** 13/08/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Melhorias no workflow precisavam de rastreabilidade, deixando claro o que mudou, por que mudou e quando mudou.
- **Decisão:** O `WORKFLOW_IMPROVEMENTS.md` é um log imutável.
  - Cada entrada é incremental, e entradas anteriores nunca são apagadas
  - Formato padronizado com Data, Alvo, Problema, Causa raiz, Correção, Arquivos e Status
  - Entradas numeradas (IMP-001, IMP-002 e seguintes)
- **Alternativas avaliadas:**
  - _Changelog tradicional (CHANGELOG.md)_. Mistura features com correções, difícil de filtrar.
  - _Git log_. Não tem contexto de por que, apenas de o que.
  - _Wiki_. Sem estrutura, difícil de consultar programaticamente.
- **Consequências:**
  - ✅ Histórico completo e imutável
  - ✅ Formato padronizado, que facilita consulta
  - ✅ Contexto de por quê preservado
  - ❌ Arquivo cresce indefinidamente (aceitável para o volume atual)
  - ❌ Requer disciplina ao registrar (não é automático)

---

## ADR-010 — Convenção de Título de Task `[<repo>] <descrição>`

- **Data:** 18/08/2026
- **Decisor:** Operador (baseado em prática do time)
- **Status:** Aceita
- **Contexto:** Tasks precisavam de um formato consistente com três propriedades. Identificar o repositório de destino. Ser legível humanamente. E suportar classificação por domínio.
- **Decisão:** O título de task segue o padrão `[{prefixo}] [<repo>] <descrição>`.
  - `[Database]` para DDL e DML
  - `[DevOps]` para pipelines e deploy
  - O `{repo}` é obrigatório (por exemplo `[Rastreabilidade.API]`)
  - Uma task equivale a um repositório ou escopo
- **Alternativas avaliadas:**
  - _Título livre_. Inconsistente e difícil de filtrar.
  - _Prefixo por área de negócio_. `[NF]-` é ilegível e não identifica o repo.
  - _Múltiplos repos na mesma task_. Viola o princípio de granularidade.
- **Consequências:**
  - ✅ Consistência visual e de filtragem
  - ✅ Rastreabilidade, com o repo identificado no título
  - ✅ Compatível com a prática existente do time
  - ❌ Títulos mais longos
  - ❌ Exigência de disciplina, uma task por repo

---

## ADR-011 — Gate de Revisão: TASKS.md Antes do Azure

- **Data:** 18/08/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Tasks estavam sendo criadas no Azure DevOps sem revisão prévia, gerando trabalho duplicado e inconsistente.
- **Decisão:** Gate obrigatório.
  1. A `gm-task-spec` gera o `TASKS.md` em markdown revisável
  2. O operador revisa e confirma (via `question`)
  3. Só então a `@gm-azure-orchestrator` cria work items no AzDO
- **Alternativas avaliadas:**
  - _Criação direta_. Rápida, mas sem revisão, e já gerou duplicatas.
  - _Revisão automática_. Impossível sem contexto humano.
  - _Dupla confirmação_. Overhead desnecessário.
- **Consequências:**
  - ✅ Elimina a criação acidental de tasks duplicadas
  - ✅ Permite revisão humana antes da escrita
  - ✅ Materializa o trabalho em markdown auditável
  - ❌ Um passo adicional, o gate
  - ❌ Requer que o módulo tenha `TASKS.md` antes de criar no AzDO

---

## ADR-012 — Detecção de Duplicidade Antes de Criar Tasks

- **Data:** 03/09/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Mesmo com o gate de revisão, tasks duplicadas eram criadas quando o operador re-executava um PBI que já tinha tasks filhas.
- **Decisão:** Gate de duplicidade obrigatório.
  1. Ler o PBI com `expand: "Relations"` para obter as tasks filhas existentes
  2. Comparar os títulos das tasks existentes com os do `TASKS.md`
  3. Match exato pula a criação e informa o operador
  4. Match aproximado pergunta ao operador
  5. Fail-open se o MCP falhar, sem bloquear por erro de infraestrutura
- **Alternativas avaliadas:**
  - _Verificação manual_. Propensa a erro, depende de memória.
  - _ID como chave_. Títulos mudam, e IDs são mais estáveis mas menos legíveis.
  - _Sem verificação_. Aceitar duplicatas é inaceitável.
- **Consequências:**
  - ✅ Elimina 100% das duplicações acidentais
  - ✅ Transparência, o operador é informado
  - ✅ Fail-open, sem bloqueio por erro de infraestrutura
  - ❌ Chamada extra ao AzDO, com expand Relations
  - ❌ Match aproximado pode gerar falsos positivos

---

## ADR-013 — Colunas de Auditoria Padrão

- **Data:** 03/09/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Tabelas novas estavam sendo criadas sem as colunas de auditoria padrão, gerando inconsistência com o legado e dificultando migração.
- **Decisão:** Toda tabela nova deve incluir as colunas de auditoria definidas na CONSTITUTION.md, por exemplo as 6 colunas com prefixo `CTR_`. Os nomes vão sempre em MAIÚSCULAS.
- **Alternativas avaliadas:**
  - _Colunas camelCase_ (`dataHora`, `createdAt`). Inconsistentes com o legado, quebram migração.
  - _Sem colunas de auditoria_. Perda de rastreabilidade de quem criou ou atualizou.
  - _Auditoria via trigger_. Complexa, com overhead de performance.
- **Consequências:**
  - ✅ Rastreabilidade de criação e atualização
  - ✅ Migração simplificada, porque o legado usa o mesmo padrão
  - ❌ Nomes longos (por exemplo, 6 colunas com prefixo `CTR_`)
  - ❌ Exigência de disciplina em toda task DDL

---

## ADR-014 — Glossário de Negócio 100% em Português

- **Data:** 20/08/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** O glossário de negócio estava sendo gerado com termos em inglês entre parênteses, dificultando a compreensão por stakeholders não técnicos.
- **Decisão:** O BUSINESS_GLOSSARY.md é 100% em português.
  - Títulos em português (por exemplo `## Vacinação`)
  - Parênteses apenas para siglas ou expansões em português (por exemplo `## GTA (Guia de Trânsito Animal)`)
  - Conceitos só existentes em inglês ganham título traduzido e explicação na definição
- **Alternativas avaliadas:**
  - _Bilíngue_ (`## Vacinação (Vaccination)`). Confuso para não técnicos e polui o documento.
  - _Inglês puro_. Inacessível para stakeholders de negócio.
  - _Português com glossário técnico separado_. Redundante e difícil de manter.
- **Consequências:**
  - ✅ Acessível para stakeholders não técnicos
  - ✅ Consistência com a convenção PT-BR do projeto
  - ✅ Siglas preservadas (GTA, PNIB e afins)
  - ❌ Termos técnicos podem perder precisão na tradução
  - ❌ Exigência de tradução cuidadosa

---

## ADR-015 — Page-Breaks em Documentos

- **Data:** 26/08/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Documentos convertidos para PDF apareciam em texto corrido, sem quebras de página.
- **Decisão:** Inserir `<div style="page-break-before: always;"></div>` antes das seções principais nos templates de fábrica externa.
- **Alternativas avaliadas:**
  - _CSS separado_. Depende do conversor PDF, não é portável.
  - _Markdown puro_. Não suporta page-breaks nativamente.
  - _Configuração do conversor_. Varia por ferramenta, não é robusto.
- **Consequências:**
  - ✅ PDFs com layout profissional
  - ✅ Compatível com a maioria dos conversores PDF
  - ✅ Não afeta o conteúdo, apenas formatação
  - ❌ HTML inline no markdown, um pouco sujo
  - ❌ Pode quebrar em conversores que não suportam HTML

---

## ADR-016 — Variable Groups no Padrão `<repo>-<env>`

- **Data:** 28/08/2026
- **Decisor:** Operador
- **Status:** Aceita
- **Contexto:** Variable Groups de CI/CD estavam sendo nomeados de forma inconsistente, dificultando a identificação do repositório e do ambiente.
- **Decisão:** Variable Groups seguem o padrão `<repo>-<env>`.
  - `<nome>.API-DES` (desenvolvimento)
  - `<nome>.API-HML` (homologação)
  - `<nome>.API-PRO` (produção)
- **Alternativas avaliadas:**
  - _Nome livre_. Inconsistente e difícil de filtrar.
  - _Prefixo por projeto_. Redundante, porque o repo já identifica o projeto.
  - _Sem ambiente_. Não permite configuração por ambiente.
- **Consequências:**
  - ✅ Consistência e filtragem fáceis
  - ✅ Identificação clara de repo e ambiente
  - ✅ Compatível com pipelines Helm
  - ❌ Nomes mais longos
  - ❌ Exigência de disciplina na criação

---

## ADR-017 — Tríade de Primary Agents Golmet (gm-req, gm-doc, gm-dev)

- **Data:** 17/09/2026
- **Decisor:** Operador / <org>
- **Status:** Aceita
- **Contexto:** O primary `gm-build` acumulava duas responsabilidades muito diferentes, a descoberta de negócio (forward) e a documentação de código legado (reverse). O usuário propôs alinhar cada letra da sigla **Golmet** diretamente a um primary especializado.
  - **R** para `gm-req` (Requirements)
  - **D** para `gm-doc` (Documentation)
  - **D** para `gm-dev` (Development)
- **Decisão:** Substituímos o `gm-build` pela Tríade Golmet.
  - O `gm-req` foca a descoberta com cliente e PO, a clarificação de ambiguidades, a geração do `REQUIREMENTS.md`, o alinhamento de escopo e os Change Requests.
  - O `gm-doc` foca a engenharia reversa de código multi-repo (IMP-013), com inspeção técnica isolada via `@gm-reverse-orchestrator`, blindagem DDD e evidências, e materializa as `specs/`.
  - O `gm-dev` foca a implementação de código e testes verdes a partir de tasks aprovadas.
- **Alternativas avaliadas:**
  - _Manter o gm-build com sub-modos_. Sobrecarga cognitiva e mistura de posturas, entre descoberta e arqueologia.
  - _gm-retro em vez de gm-doc_. Menos mnemônico, quebra a simetria da sigla Golmet.
- **Consequências:**
  - ✅ Clareza cognitiva absoluta para o operador (Tab entre R, D e D)
  - ✅ Isolamento de contexto no `gm-doc` via `@gm-reverse-orchestrator`
  - ✅ Separação clara entre elicitação de negócio e arqueologia de código

---

## ADR-018 — Quadri Golmet: Expansão com o Primary `gm-devops`

- **Data:** 18/10/2026
- **Decisor:** Operador / <org>
- **Status:** Aceita
- **Contexto:** O ADR-017 registrou a Tríade (`gm-req`, `gm-doc`, `gm-dev`). O domínio DevOps (setup de VPS, pipeline de deploy, troubleshooting e observabilidade, per IMP-101) cresceu sem primary próprio. Enquanto isso, o registry e o ARCHITECTURE já tratavam o workflow como Quadri, e README, glossário e footers ainda diziam Tríade, com a documentação divergindo do estado real. A mesma revisão (IMP-106) constatou duplicidade de numeração no ADR-014, entre Glossário e Tríade, e a entrada da Tríade foi renumerada para ADR-017.
- **Decisão:** Formalizamos a **Quadri Golmet**, com `gm-req`, `gm-doc`, `gm-dev` e `gm-devops`. O `gm-devops` é primary com permissão ampla no mesmo padrão da Tríade original, delegando ao `@gm-devops-orchestrator`. ADRs anteriores que citam Tríade permanecem imutáveis como registro histórico. A partir desta entrada, a convenção é Quadri Golmet.
- **Alternativas avaliadas:**
  - _Manter a Tríade e rotear DevOps pelo `gm-dev`_. Mistura implementação com infraestrutura e perpetua a divergência documental.
  - _Quinto primary para integrações (GitHub e Figma)_. Domínios de integração são bem servidos por subagents orquestradores.
- **Consequências:**
  - ✅ Documentação alinhada ao estado real do registry (achado da análise arquitetural IMP-106)
  - ✅ Onboarding e roteamento entre primaries passam a incluir a rota DevOps
  - ❌ Referências históricas à Tríade exigem leitura contextual (o ADR-017 é a origem)
  - **Errata (18/10/2026).** A cláusula de permissão ampla no padrão da Tríade é imprecisa para o `gm-devops`. Ele mantém o escopo do IMP-103 (`edit/write: deny`, modo guiado em que o operador executa na VPS; ver PERMISSIONS.md §Primary agents, com status ajustado). A decisão de formalizar a Quadri permanece inalterada.

---

## ADR-019 - Motor do Grafo de Conhecimento em Go (CLI `golmet graph` + tool `gm_graph`)

- **Data:** 20/11/2026
- **Decisor:** Operador (Victor Souza)
- **Status:** Aceita
- **Contexto:** A skill `gm-knowledge-graph` foi concebida com um script determinístico externo (`scripts/build-knowledge-graph.mjs`) que o runtime agêntico executa via Node (IMP-148, Node ≥ 18). O componente chegou a nascer FANTASMA (IMP-008, com a SKILL.md documentando um script inexistente, e a skill abortava no Passo 2), foi implementado em Node no ciclo anterior e validado com um fixture de 38 checks com paridade byte a byte contra o paliativo da sessão (183 nós · 398 arestas). O port para dentro do binário elimina a última dependência de runtime externo do kit para trabalho determinístico e aproxima o comando dos padrões já consagrados (`validate`, `doctor` e `lint`).
- **Decisão:** Portar o motor COMPLETO (parsers T1-T5, poda, saneamento, seletor de conteúdo e 3 emissores) para **Go dentro do binário**, com três superfícies.
  - **CLI `golmet graph`**. As flags são `--config-root`, `--packs-root`, `--projects-root`, `--out`, `--pack`, `--scope`, `--max-nodes`, `--from-json`, `--what` e `--json`. O contrato de artefatos é o mesmo (`graph.json`, `knowledge-graph.html`, `knowledge-graph.md`). Strict somente no registry (exit 1). T1-T4 ausente vira aviso com grafo parcial. A saída é integral ou nada. Sem rede. HTML self-contained com template embutido no binário.
  - **Tool MCP `gm_graph`**, a 15ª tool. É um wrapper fino da função Go interna, no mesmo padrão de `gm_validate` e `gm_doctor`. Read-only nas fontes e SEM confirm, gravando apenas os 3 artefatos no destino.
  - **Skill `gm-knowledge-graph`**. O Passo 2 passa a executar `golmet graph` (ou `gm_graph`). O julgamento de ruído do Passo 3 permanece AGÊNTICO.
  - **Princípio de arquitetura (registro normativo).** *determinístico mora no CLI; o que é da organização mora no PACK (dados read-only, sem lógica); o julgamento mora no RUNTIME (skill agêntica).*
  - **Seletor de conteúdo `--what`.** A intenção da tool é o grafo visual do ecossistema Golmet, mostrando a estrutura do Golmet, o pack, a docs gerada ou tudo ao mesmo tempo.

| `what` | Stores | Conteúdo |
|---|---|---|
| `workflow` | T5 | registry (primaries, subagents, domains, skills), AGENTS.md, fundado_em |
| `pack` | T1+T2+T3 | domínios de conhecimento (staleness), patterns, rules + índice lazy |
| `docs` | T4 | módulos de produto (RNs/PENDs, ADRs, TRACEABILITY, features, specs) — combinável com `--scope <módulo>` |
| `all` (default) | T1-T5 | tudo (comportamento histórico da skill) |

Combinável com `+` (por exemplo `what: workflow+pack`). **Arestas cruzadas** (`indice_lazy` T5→T3, `fundado_em` T5→T1, `aplica_em` T2→T4) só entram quando origem E destino estão selecionados.
- **Paridade:** O fixture de 38 checks da `gm-knowledge-graph` é o critério de paridade. O `graph.json` e o HTML do comando Go são byte-idênticos aos do extrator Node de referência, exceto o `gerado_em`, normalizado com precisão de MINUTO para idempotência de saída. A paridade inclui contagens por tipo, avisos na mesma ordem e o embed JSON do HTML. O `knowledge-graph.md` diverge só na linha de proveniência, com o texto "Gerado por golmet graph (motor determinístico do kit — ADR-019)". O baseline do md no fixture é congelado do próprio Go.
- **Alternativas avaliadas:**
  - _Híbrido MCP→node, com a tool spawnando `node build-knowledge-graph.mjs`_. **REJEITADA.** Contradiz o princípio acima, porque o determinístico mora no CLI, e não num runtime externo orquestrado pelo MCP. Mantém a dependência Node ≥ 18 (IMP-148) e a fragilidade de caminho de script materializado. A experiência do IMP-008, com uma skill documentando um script que não existia (o componente fantasma), é a evidência histórica de que a indireção runtime→script é ponto único de falha silenciosa.
  - _Manter o .mjs como referência e o Go como mirror_. Dois motores para manter significam drift garantido. O fixture com baseline congelado do .mjs já cumpre o papel de referência sem código duplo.
  - _Skill 100% agêntica, sem motor_. Parse manual em escala pelo runtime é proibido pelo próprio modo de erro da skill (R4/IMP-148), e foi a causa raiz do IMP-008.
- **Consequências:**
  - ✓ O Node ≥ 18 deixa de ser requisito DESTA skill (o IMP-148 segue válido para outros consumers, se houver)
  - ✓ 15ª tool MCP (`gm_graph`) com o mesmo contrato de confiança das demais (JSON estruturado, degradação declarada)
  - ✓ Determinismo auditável byte a byte entre CLI e MCP (mesma função Go)
  - ✓ A infraestrutura `files:` do renderer (ciclo anterior) permanece como capacidade genérica para skills futuras com scripts
  - ✗ O `.mjs` é REMOVIDO na mesma release, e o baseline de paridade no fixture é o registro do comportamento de referência
  - ✗ O port exige disciplina de paridade a cada evolução do motor, e o eval do fixture é o gate

---

_Este arquivo é mantido pela Quadri Golmet (gm-req, gm-doc, gm-dev, gm-devops) e atualizado quando novas decisões arquiteturais são tomadas. Cada ADR é imutável após registro, e decisões revistas recebem nova entrada com referência à anterior._
