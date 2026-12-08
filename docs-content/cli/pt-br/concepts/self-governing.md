

# Self-governing, o lint carrega o estado

No tutorial [04](/docs/pt-br/getting-started/04-o-ciclo-de-uma-feature), o `golmet validate` conferiu o ciclo inteiro da RN-001 e saiu verde. Esta página explica a filosofia por trás desses checks, e por que o Golmet funciona justamente onde os processos tradicionais apodrecem. O nome dessa filosofia é self-governing, a autogovernança determinística do kit.

## O princípio

**A IA não carrega o estado todo. O lint carrega, e a IA corrige o que o lint aponta.** Parece invertido, mas é o que faz o sistema operar. O lint (`golmet lint`) é uma varredura determinística, com a mesma árvore, a mesma saída e nenhum julgamento.

Ele aponta exatamente o que está quebrado, e a remediação cita a skill responsável pela correção. Nenhum agent precisa re-derivar o estado do projeto. Ninguém precisa lembrar de conferir nada.

## Os dois níveis e o que vigiam

O **hard** é o `golmet validate`, cujas regras H1 a H10 do FORMAT bloqueiam. Feature nunca nasce de um PEND (H1). Feature pronta exige RN ativa (H3). RN ativa exige evidência (H4).

A evidência resolve no código (H7). As referências cruzadas resolvem (H10). O estado no índice é história imutável (H8). É o que bloqueia o merge.

O **soft** é o resto, e não bloqueia sozinho. Entram os avisos S1 a S5 do doctor (evidência stale, capacidades ausentes com degradação declarada) e o lint L1 a L10.

No lint moram as refs mortas da doc (L1), os órfãos sem proveniência (L3) e as entradas stale de manifest (L4). Seguem os nomes fora do padrão (L5), os componentes `gm-*` fantasma citados (L6), a estrutura canônica (L7) e o tamanho dos agregados (L7-size). Fecham a lista a conformidade definitivo↔template (L8), o schema dos registries (L9) e o estado interno dos state packs (L10). Nada disso bloqueia sozinho, mas tudo aparece, sempre.

## Onde roda

O lint roda em três lugares. No CI do repo do kit, onde doc com ref morta vira build quebrado. Via MCP (`gm_lint`, read-only para os agents). Nos gates das skills de manutenção, como o `gm-setup` que valida pós-install, o `gm-workflow-improver` que exige lint verde pós-correção e os `gm-pack-*` que validam pós-publish/update.

O `golmet validate` é o gate do dia a dia, e o `--json` é o contrato para CI e agents.

A consequência prática é direta. A documentação do MeuApp continua correta não porque alguém tem disciplina, mas porque **desviar dela é o caminho difícil**.
