

# O que o GOLMET entrega

O GOLMET é um CLI acompanhado de um toolkit agêntico. Juntos, os dois transformam requisitos em conhecimento governado, validado e versionado, seja para um desenvolvedor solo, seja para uma empresa inteira. A expressão chave aqui é verdade documentada. O produto final do GOLMET é a verdade do seu projeto registrada em documentos que a própria máquina confere. Esta página lista tudo que ele entrega, camada por camada, num lugar só. Cada item aponta a página de detalhe.

## 1. Um toolset agêntico completo, instalado em um comando

O `golmet install` materializa o toolset embarcado no seu engine. Engine é o programa de IA agêntica em que você trabalha, como OpenCode ou Claude Code. O material entregue soma **124 componentes**, sendo **4 primary agents** (Requisitos, Documentação, Dev, DevOps), **25 subagents** e **95 skills**. O wizard interativo serve o operador, os flags explícitos servem scripts e um relatório final mostra a saúde da instalação. Veja [init.md](/docs/pt-br/concepts/init).

## 2. Camadas de conteúdo, de onde vem cada arquivo

Todo arquivo na sua máquina tem dono e precedência declarados, e os donos formam quatro camadas. A **L0 embarcada** mora dentro do binário e funciona offline. A **L1 FULL** é o kit materializado no engine, com o kit como escritor único. A **L2 packs** carrega o conteúdo da sua organização. A **L3 local** são as suas criações.

Quando duas camadas fornecem o mesmo componente, vale a precedência local > pack > full > base. Na prática, o seu ajuste fino vence, e o embutido perde. Veja [layers.md](/docs/pt-br/concepts/layers).

## 3. `profile/`, a sua camada pessoal

A pasta `profile/` guarda a identidade do seu cliente e a sua como operador, além das regras canônicas de comportamento do kit, como a integração [context7](/docs/pt-br/concepts/context7) e os stack templates. Os templates vivem no kit e **nunca são instalados**. O config carrega só os definitivos, que são pessoal-por-design, isto é, nunca versionados e nunca sobrescritos. Veja [profile.md](/docs/pt-br/concepts/profile).

## 4. Packs, o conhecimento da organização, distribuído

Um **state pack** é o repositório Git da organização, clonado no config do engine como working copy, a cópia local de trabalho. O fluxo é bidirecional. A equipe herda o conteúdo via `golmet pack add`/`update`, e você publica a maturidade acumulada via `golmet pack publish`.

Dentro do pack, três prateleiras têm escritores canônicos. **`rules/`** guarda normas com gatilho de leitura, **`domains/`** guarda fundamentos de domínio de fontes primárias e **`accumulation/`** guarda patterns, metrics e nuances. O ferramental do pack (skills/agents) é materializado no engine, e os dados são lidos localmente. Veja [knowledge.md](/docs/pt-br/concepts/knowledge).

## 5. Engenharia reversa, a verdade documentada do que já existe

Nem todo projeto começa do zero. O GOLMET analisa o código-fonte congelado de sistemas em produção e o transforma em verdade documentada, com modelos, contratos, regras de negócio e o golden master de UI, a captura visual de referência das telas antigas. Toda afirmação carrega a evidência. O que a IA descobre entra no workflow novo como candidato, não suposições. A leitura guiada permite a um humano validar o que a IA documentou. Veja [reverse.md](/docs/pt-br/concepts/reverse).

## 6. Organização, governança empresarial

Um **container** guarda múltiplos workspaces de produto, sendo o workspace a pasta de um produto governada pelo kit. O container tem o próprio `golmet.yaml`. Um catálogo global de organizações vive em `~/.golmet/organizations.json`. Os dois modelos de versionamento são `org-repo` e `produtos-repo`. A empresa governa as normas uma vez, e todo produto herda. Veja [organization.md](/docs/pt-br/concepts/organization).

## 7. Autogovernança determinística

Três validadores mantêm o sistema alinhado a contratos declarados. O **`golmet validate`** confere o workspace contra o FORMAT, com as regras H1 a H10. O **`golmet doctor`** verifica a saúde S1 a S5 e o estado do engine-config, que pode ser gerido, pessoal ou de pack. O **`golmet lint`** executa L1 a L12, de referências mortas a encoding. A lista inclui órfãos, manifest stale, nomes, componentes fantasma, estrutura canônica, conformidade definitivo↔template, schema de registry, estado de pack e diagramas Mermaid.

Os três rodam em CI, CLI e MCP. O lint carrega o estado todo, e o agent corrige o que ele aponta. Veja [self-governing.md](/docs/pt-br/concepts/self-governing).

## 8. Servidor MCP, 14 tools na sessão do agent

MCP é o protocolo com que o engine expõe tools para a sessão do agent. O kit serve a si mesmo via MCP, com `gm_validate`, `gm_doctor`, `gm_next`, `gm_status`, `gm_index`, `gm_eval`, `gm_eval_reports`, `gm_jev_classify`, `gm_lint`, `gm_upgrade`, `gm_update`, `gm_pack_update`, `gm_pack_list`, `gm_pack_publish`. Com essas tools, a sessão do agent valida, roteia e corrige sem sair do chat. A referência fica em [../reference/tools.pt-br.md](/docs/pt-br/reference/tools).

## 9. Self-update com release verificada

O `golmet upgrade` busca a última release do GitHub e verifica o hash **SHA-256** antes de tocar no binário. A substituição é segura no Windows, com rollback `.old`, e o conteúdo gerido é re-materializado, ou seja, os arquivos que o kit escreve e o manifest controla. A distribuição cobre binários multiplataforma mais um launcher npm. Veja [self-governing.md](/docs/pt-br/concepts/self-governing).

## 10. Gates de qualidade desde o primeiro dia

O kit testa a si mesmo. São **evals**, 61+ fixtures que pontuam skills de forma determinística, o **gate de neutralidade**, que impede qualquer identidade de org/cliente no conteúdo embarcado, e **golden byte-equality** entre fonte e materialização. Toda release roda o lint contra o próprio kit no CI.

## 11. Saída limpa

O `golmet uninstall` remove toda a estrutura **camada por camada**, com contagens reais. Por default, tudo vem selecionado, exceto os packs. O seu working copy local fica deselecionado, e o repositório remoto nunca é tocado. Veja [init.md](/docs/pt-br/concepts/init).

## O design em um diagrama

A plataforma inteira se sustenta sobre a seguinte tese.

> **O workflow é uma máquina de estados documental do produto.** O formato é o contrato. O kit é o motor determinístico. O runtime é a camada agêntica que executa por capacidades.

Três camadas se dividem **por natureza**, e não por tier de cliente. Cada uma tem cadência de mudança e canal de distribuição próprios, como o diagrama mostra.

```
┌─────────────────────────────────────────────┐
│ 1. FORMAT — spec versionada                 │
│    layout do workspace · schemas dos        │
│    artefatos · transições de estado ·       │
│    gramática de evidência                   │
├─────────────────────────────────────────────┤
│ 2. KIT — CLI determinístico (sem LLM)       │
│    init · validate · doctor · pack · mcp ·  │
│    upgrade · uninstall · template           │
├─────────────────────────────────────────────┤
│ 3. RUNTIME — camada agêntica, por           │
│    capacidades: perfil essencial (qualquer  │
│    engine) · FULL (runtime de referência:   │
│    OpenCode)                                │
└─────────────────────────────────────────────┘
```

O contrato normativo vive em [docs/FORMAT.md](/docs/pt-br/format). Os validadores da seção de autogovernança garantem tudo que esta página lista.
