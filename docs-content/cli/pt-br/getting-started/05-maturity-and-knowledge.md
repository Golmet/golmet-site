# 05. O que sobra quando o projeto termina (o ciclo do pack)

Você fechou a RN-001 do MeuApp entregue e validada no tutorial anterior. Imagine o
projeto inteiro terminando assim, com validate verde e cliente satisfeito. Neste
tutorial você descobre o que sobra dessa história. Ao fim, você saberá onde a
maturidade da organização mora e como o próximo projeto a herda no primeiro dia.

O que sobra não é só o código. É a maturidade, formada pelos padrões que funcionaram,
pelas métricas que os evals, os testes de regressão do kit, mediram, pelas lições
finas que o time aprendeu e pelo conhecimento de domínio que foi pesquisado. A
pergunta deste tutorial é uma só. Onde essa maturidade mora, e como ela chega no
próximo projeto.

A resposta tem um nome, o pack, e um ciclo completo que este documento atravessa do
início ao fim. O projeto fecha. A retrospective extrai. O pack acumula. O publish
sobe. O repo da org guarda. O próximo projeto herda.

## 1. Criar o repo do pack na organização

A maturidade é um ativo da organização. Por isso ela mora num repositório Git próprio
da org, e não numa pasta solta do seu computador. Crie o repo privado na interface do
GitHub ou com a CLI.

```bash
gh repo create <org>/<pack-repo> --private
```

O nome fica a seu critério. O que importa é um repo privado, da org, com espaço para
crescer. Este repo é a fonte da verdade da maturidade da organização. Tudo que os
projetos revelarem sobe para cá.

## 2. Criar o pack, na primeira vez

Com o repo criado, a skill **`gm-pack-scaffold`** monta o esqueleto completo do pack
a partir do contrato do FORMAT §3.1. Ela faz o commit inicial e entrega a estrutura
canônica abaixo.

```
pack.yaml                    # o manifesto do pack (kind: state — working copy bidirecional)
README.md                    # o propósito do pack
skills/                      # skills/agents que a org compartilha por overlay
rules/                       # as normas da org (uma por arquivo, com gatilho)
domains/                     # a fundação de domínio (KNOWLEDGE.md por domínio)
accumulation/                # o aprendizado acumulado:
├── patterns/                #   os padrões reutilizáveis (por tipo: code, process…)
├── metrics/                 #   as métricas acumuladas dos projetos
└── nuances/                 #   as observações finas, uma por tema
```

O que cada parte é. O `pack.yaml` declara o que o pack fornece e o arquétipo. O
`kind: state` diz que o clone é uma working copy bidirecional, e não um cache de
leitura. As pastas `rules/` e `domains/` guardam o conhecimento declarativo, o jeito
da casa e o entendimento do domínio. A `accumulation/` recebe o aprendizado
acumulado, e cada projeto deposita aqui enquanto o pack guarda a história.

## 3. Vincular na sua máquina

```bash
golmet pack add <url-do-repo> --engine opencode
```

O kit clona o repo para `<config>/packs/<id>/`, a working copy, a cópia de trabalho
ligada ao repo. Ele está conectado, porque o origin aponta para ele, e o kit sabe que
aquilo é pack, não arquivo solto. A partir daqui, a maturidade da org está disponível
na sua máquina. As normas com gatilho entram no `AGENTS.md`, e os patterns, os padrões
reutilizáveis, ficam visíveis para as skills.

## 4. A retrospective, a cada projeto que fecha

O MeuApp fechou. Antes de arquivar, rode a **`gm-project-retrospective`**, a skill que
conduz a extração do que o projeto revelou. Os escritores canônicos gravam no working
copy do pack.

- Os padrões que funcionaram vão para `accumulation/patterns/<tipo>/`, pela
  **`gm-pattern-extractor`**. Um padrão traz o problema, a solução e o código que o
  demonstra.
- As métricas da retrospectiva, como cobertura e evals, vão para
  `accumulation/metrics/`, pelo **`gm-metrics-collector`**.
- As observações finas, como "o scheduler tem drift de 2s com o banco de confirmação",
  vão para `accumulation/nuances/<tema>.md`, pelo **`gm-nuance-collector`**. Uma
  nuance por tema, em modo append-only, que só acrescenta e nunca apaga.
- O conhecimento de domínio que o projeto pesquisou vai para `domains/`, pela
  **`gm-domain-research`**, quando fundado com fontes primárias com URL e data de
  acesso.

Cada escritor tem formato e gatilho próprios. Quando o artefato não tem destino
óbvio, o roteador de conhecimento
([docs/concepts/knowledge](/docs/pt-br/concepts/knowledge)) decide.

## 5. Subir para o repo da org

```bash
golmet pack publish
```

O publish faz o commit do WIP, as mudanças não commitadas do working copy, e o push
para o repo da org. A fonte da verdade da maturidade fica atualizada. A regra é
deliberada. O publish é manual por design, e o operador decide quando o conhecimento
está pronto para ser compartilhado. Nada sobe sem a sua mão. O kit nunca descarta o
que a equipe acumulou, e também nunca publica sem decisão.

## 6. Herdar

O próximo projeto da MinhaOrganizacao roda o `golmet pack add` de novo. A máquina
nova de um colaborador que entra faz o mesmo. A maturidade acumulada está lá na hora,
com as normas da casa, os patterns que o MeuApp deixou e a fundação de domínio. Para
quem já tem o pack vinculado, o **`golmet pack update`** sincroniza o repo para o
working copy, com auto-commit da acumulação local e rebase. Nunca descarta o que você
tem.

**O Golmet amadurece com o uso. O primeiro projeto ensina. O segundo herda.**

## O ciclo, de cima

```
   projeto fecha (validate verde, entregas done)
           │
           ▼
   gm-project-retrospective ── extrai (patterns · metrics · nuances · domains)
           │                          grava NO WORKING COPY do pack
           ▼
   golmet pack publish ── commit do WIP + push (manual por design)
           │
           ▼
   repo da organização (ex.: <org>/<pack-repo>) ── a fonte da verdade
           │
           ▼
   golmet pack add (o próximo projeto · a máquina nova) ── herdando
```

O que este ciclo compra para a organização aparece no segundo projeto. Ele começa com
as normas da casa no lugar, os padrões provados disponíveis e a fundação de domínio
pesquisada. A IA dele herda o jeito da casa no primeiro dia.

## A jornada termina, o ciclo continua

[00. Por que o Golmet existe](/docs/pt-br/getting-started/00-por-que-golmet) ·
[01. A Organização](/docs/pt-br/getting-started/01-organizacao) ·
[02. O projeto](/docs/pt-br/getting-started/02-projeto) ·
[03. A IA no ciclo](/docs/pt-br/getting-started/03-trabalhando-com-ia) ·
[04. O ciclo de uma feature](/docs/pt-br/getting-started/04-o-ciclo-de-uma-feature) ·
[05. A maturidade](/docs/pt-br/getting-started/05-maturity-and-knowledge).

Para os conceitos em profundidade, o ecossistema de conhecimento inteiro está em
[docs/concepts/knowledge](/docs/pt-br/concepts/knowledge).
