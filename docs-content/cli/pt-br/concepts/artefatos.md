

# A arquitetura de artefatos do Golmet

Todo documento de um workspace Golmet, a pasta do seu produto governada pelo kit, nasce de outro documento e alimenta os seguintes. Os diretórios, os formatos e as validações existem para sustentar exatamente essa cadeia. Esta página conta a cadeia como história, a mesma jornada dos [tutoriais](/docs/pt-br/getting-started/00-por-que-golmet) vista de cima, e fecha com a tabela de referência completa.

## A história, a semente e a descendência

Tudo começa com o `PROJECT_CHARTER.md`, o charter. Ele declara o que o produto é e de onde vem o código (a tabela de Repos do §1). O charter é o primeiro documento, e tudo que existe no workspace do MeuApp descende dele. Por isso o `golmet validate` reclama quando o charter está ausente ou ilegível. Sem semente, não há árvore.

O segundo elo é o `REQUIREMENTS.md`, com as regras de negócio do produto. Essas regras, as seções `## RN-NNN` conhecidas como RNs, refinam o charter. O charter diz que o produto é de agendamento. As RNs dizem que o agendamento exige confirmação de vaga numa janela de 15 minutos.

As RNs confirmadas são o **único** fundamento de implementação. Uma Feature só pode nascer ancorada numa RN (`anchor: RN-001`). Ancorar num PEND, a pendência que ainda ninguém confirmou, é erro bloqueante (H1). É essa regra que impede o time de implementar o que ninguém confirmou.

O terceiro elo são os specs, a resposta ao COMO. Cada RN com implementação à frente ganha a pasta `analysis/RN-NNN — título/`, com a análise funcional e a técnica. A spec é escrita a partir da regra, nunca ao contrário.

Quando a spec diverge da RN, uma de duas coisas aconteceu. Ou a spec está `stale` e precisa declarar por qual CR (o Change Request, registro de mudança pós-confirmação), ou houve erro de derivação. É por isso que o FORMATO tem a seção §7.7.

O agregado `specs/DATA_MODEL.md` cresce por maturidade. A quebra por micro-contexto existe para que quem implementa uma RN não precise carregar o banco inteiro.

A entrega acontece no delivery. A Feature em `delivery/<grupo>/RN-NNN — título — Feature.md` é o andamento do trabalho, com tasks que têm estado e dono, e as skills de dev coordenam a execução. Quando a feature anda, a RN sobe para `active`. A subida exige evidência no formato `[path:line @hash]`, o vínculo de arquivo, linha e commit com o código.

A evidência é o fecho, e aqui está a diferença do Golmet para qualquer doc tradicional. A RN-001 não diz que foi implementada. Ela **aponta** para o código, e o `golmet validate` confirma que o apontamento é real. O arquivo existe, a linha existe e o hash é o HEAD, conforme H7 e S2. A documentação que a máquina confere é a única em que o time continua confiando.

O índice guarda a memória dos estados. O `golmet.index.json` registra o estado de cada entidade na última validação boa. Quando uma regra muda depois de confirmada, o caminho é o CR. O `CHANGE_REQUESTS.md` registra a mudança, a RN atualiza e o spec desce para stale com a razão. Quando uma decisão técnica é tomada, ela vira um ADR (Architecture Decision Record) no `DECISIONS.md`.

O ADR fica imutável, porque a história do porquê é o que o time vai reler. E o que fecha o círculo do conhecimento vem por último. O TRACEABILITY (no `quality/`) mapeia RN → documentos gerados. O pacote de conhecimento (patterns, domains, rules) herda o que o projeto revelou. A cadeia não termina na entrega, termina virando ativo da organização.

## A tabela de referência

| Documento | Onde vive | Alimenta | É alimentado por | Quem produz (`gm-*`) |
|---|---|---|---|---|
| `PROJECT_CHARTER.md` | raiz do workspace | REQUIREMENTS, specs, tudo | a conversa de fundação | `gm-charter` |
| `REQUIREMENTS.md` (RNs + PENDs) | raiz | specs, delivery (as âncoras) | charter + a elicitação com o dono | `gm-req` (a via do `gm-clarify`) |
| `CHANGE_REQUESTS.md` (CRs) | raiz | RNs (a atualização), specs (o stale) | mudanças pós-confirmação | `gm-req` (o `gm-change-request`) |
| `DECISIONS.md` (ADRs) | raiz | as decisões técnicas dos specs | a discussão de arquitetura | `gm-decision-log` |
| `analysis/RN-NNN/` (análise funcional + técnica) | analysis/ | a Feature e as tasks | as RNs | `gm-taskspec` |
| `specs/DATA_MODEL.md` etc. | specs/ | implementação, db drift | as RNs | `gm-datamodel`, `gm-apicontracts`, `gm-arch`, `gm-uispec`, `gm-criteria` |
| `delivery/RN-NNN — Feature.md` | delivery/ | o código (as tasks) | a análise técnica | `gm-taskspec` |
| `golmet.index.json` | raiz | as comparações do validate | a prosa (o kit escreve) | o kit (`golmet validate`/`index`) |
| `quality/TRACEABILITY.md` | quality/ | a auditoria de cobertura | tudo | `gm-traceability` |
| pack de conhecimento (`rules/`, `accumulation/`, `domains/`) | pack da org | os próximos projetos | os retrospectos e decisões | `gm-rule-keeper`, `gm-pattern-extractor`, `gm-domain-research` |

## As regras que sustentam a cadeia

A cadeia só vale se for verificada. O [FORMAT v1](/docs/pt-br/format) define os checks que a impedem de apodrecer. Entre eles estão o H1 (PEND nunca ancora Feature), o H3 (Feature pronta exige RN ativa), o H4 (RN ativa exige evidência), o H7 (a evidência resolve no código), o H10 (as referências cruzadas resolvem) e o H8 (o estado no índice é a história, pois um ADR aceito não muda). O soft (S1 a S5) e o lint (L1 a L10) vigiam o resto, com a disciplina completa em [FORMAT §9](/docs/pt-br/format#9-enforcement-d3-dois-níveis).
