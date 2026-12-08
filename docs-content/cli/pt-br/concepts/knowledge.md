

# O ecossistema de conhecimento

O tutorial [05](/docs/pt-br/getting-started/05-maturity-and-knowledge) contou o que sobra quando o projeto termina. Esta página abre o ecossistema inteiro. Você vai ver onde o conhecimento mora, quem escreve nele e como um artefato novo acha o seu lugar.

## Os três prateleiras do state pack

O conhecimento da MinhaOrganizacao vive num **state pack**, um repositório Git clonado em `packs/<id>/` no config do engine, a pasta de configuração do engine no seu usuário. A equipe herda o pack via `golmet pack update`. Dentro dele, três prateleiras com donos e formatos definidos.

**`domains/`** é a fundação. Guarda o conhecimento de domínio pesquisado em fontes primárias, com URL e data de acesso. Escreve nele o `gm-domain-research`, ANTES de qualquer componente consumir o domínio.

**`accumulation/`** é o aprendizado. Reúne patterns extraídos pelo `gm-pattern-extractor`, métricas pelo `gm-metrics-collector` e nuances pelo `gm-nuance-collector`.

**`rules/`** guarda as normas com gatilho, escritas pelo `gm-rule-keeper`, no formato detalhado em [profile.md](/docs/pt-br/concepts/profile).

A separação não é burocrática. Cada prateleira tem um ciclo de vida diferente. A fundação muda devagar, porque o domínio não muda toda semana. O aprendizado cresce a cada projeto. As normas consolidam quando o time decide.

## O roteador, para onde vai o que

No meio do trabalho surge o artefato sem destino óbvio. A descoberta de que fazemos deploy de um jeito próprio pode virar nuance, pattern ou norma. Classificar não é tarefa do operador. O roteador, a skill `gm-knowledge-route` guiada pela tabela T1 a T5 do AGENTS.md, classifica o encaixe e **delega ao escritor canônico**, pois cada prateleira tem UM escritor, nunca dois.

A regra central é **rota, nunca replique**. Cada prateleira tem o seu índice. Copiar conteúdo entre elas leva o conhecimento a apodrecer em duas versões diferentes.

**A válvula de escape** cobre o que não encaixa em nada. O artefato nasce na zona de trabalho (`.golmet/`), nunca solto. Quando ganha função, o escritor canônico o promove.

## Por que pack e não pasta solta

Um state pack é um repo Git próprio. O `pack publish` empurra para o remoto. O `pack update` puxa para a equipe, com auto-commit da acumulação local e rebase. E o kit **nunca descarta** o que a equipe acumulou.

É a diferença entre o conhecimento morar num arquivo que ninguém versiona e morar num ativo versionado da organização.
