
# As camadas do lint (L1-L14)

O `golmet lint` é a varredura estrutural determinística do kit, do config do
engine e dos packs. Ele é read-only, nunca adivinha e carrega o estado todo.
O agent não consegue carregar esse estado sozinho, e daí sai a divisão de
trabalho. **O lint carrega tudo, e o agent corrige o que o lint aponta.**
O ciclo fica assim. O lint detecta e explica com arquivo, linha e remediação
PT-BR. O agent corrige. O lint confirma.

O lint roda em três lugares. No **CI**, o kit roda o lint contra si mesmo
antes de qualquer release. No **CLI**, você chama `golmet lint`. No **MCP**,
a tool `gm_lint` deixa a sessão do agent varrer e corrigir. As skills de
manutenção também o chamam. `gm-agent-health-monitor` o usa como verificação
estrutural de saúde, `gm-setup` como validação pós-install,
`gm-workflow-improver` como gate pós-correção e `gm-pack-orchestrator` para
a estrutura do pack após publish/update.

A convenção de severidade separa dois níveis. **Error** quebra o contrato ou
o render. **Warning** é drift de qualidade/UX que não bloqueia o fluxo.

## As camadas

| Check | Severidade | Resumo |
|---|---|---|
| L1 | error | referência morta: path citado em `` `backticks` ``/link de `*.md` não existe em raiz conhecida |
| L3 | warning | órfão: arquivo do config sem proveniência (manifest / pessoal / pack / allowlist / citado) |
| L4 | error | entrada stale no manifest de conteúdo (o arquivo não existe no disco) |
| L5 | warning | nome estrutural fora de kebab-case ASCII |
| L6 | error/warning | componente fantasma: `gm-*` citado que não existe no registry (error em sources; warning em docs históricos) |
| L7 | error | estrutura de pastas fora do padrão canônico declarado (+ `L7-size` warnings para agregados unitários acima do limiar) |
| L8 | warning | definitivos que perderam o esqueleto estrutural mínimo declarado pelos templates do kit |
| L9 | error | schema do registry de stack-templates (o materializado do kit e os registries da org in-pack) |
| L10 | error/warning | internos dos state packs: `rules/*.md` sem gatilho explícito, tipos de pattern fora da taxonomia EN, `domains/` sem INDEX/KNOWLEDGE, working copy sem `pack.yaml` |
| L11 | warning | diagramas Mermaid quebrados ou mal formatados |
| L12 | error (BOM = warning) | encoding e texto quebrado: bytes não-UTF-8, U+FFFD, acentos com dupla codificação, UTF-16/BOM |
| L13 | warning | âncoras de idioma: link de um doc `*.pt-br.md` apontando destino EN quando o par PT-BR existe no disco |
| L14 | error | front matter YAML inválido: bloco `---` … `---` na primeira linha que não parseia como YAML genérico (ex.: valor com `: ` sem aspas) |

## L1 — referências mortas (error)

Todo path citado em `` `backticks` `` ou link markdown dos `*.md` varridos
precisa resolver em uma raiz conhecida. As raízes conhecidas são o dir do
arquivo, a raiz do kit e a raiz do config. O escopo cobre sources/docs do
kit e o `AGENTS.md` + `profile/` do config. Os `*.md` de packs NÃO são
varridos no v0.1. Docs de negócio do pack citam paths de PRODUTO por design
(o `deploy.yml` do repo de produto, por exemplo). Varrê-los geraria
falso-positivo estrutural, e refs internas do pack são domínio do L5/L7.
Falsos-positivos conhecidos são tratados com raízes declaradas. `profile/x`
resolve o `coredata/rules/x` canônico do kit. Refs de module-stores e
`skills/<id>` resolvem contra o registry.

Um finding real sai assim.

`` L1 AGENTS.md:6 — referência morta: `rules/client-profile.template.md` não existe ``

O fix é apontar a citação para o path certo. O template é emitido por
`golmet template client-profile` e não fica no config.

O comportamento fica travado pelos testes `TestL1DeadRefsAndFalsePositives`,
`TestL1RuntimeViewConfig` e `TestL1ContainerResolvesEngineConfigRoot`.

## L3 — órfãos (warning)

Um arquivo do config pode ficar sem dono. O L3 marca o que nenhum mecanismo
reclama. Não está no manifest, não é pessoal-por-design, não está dentro de
um state pack, não está na allowlist de órfãos declarada e não é citado.
O fix é uma decisão. Mova para o lugar canônico, designe
pessoal-por-design, apague ou amplie a **allowlist de órfãos declarada** se
for órfão-legítimo.

O comportamento fica travado pelo teste `TestL3OrphansWithAllowlistAndCited`.

## L4 — entradas stale no manifest (error)

Uma entrada de proveniência no `.golmet/manifest.json` pode apontar para um
arquivo que não existe mais no disco. O kit removeu ou moveu o arquivo, mas
o inventário manteve a linha. É o sinal clássico depois de um refactor ou de
uma onda de uninstall.

Um finding real sai assim.

`L4 rules/packs/<pack-id>.md — entrada stale`

O fix tem dois caminhos. Re-materialize com `golmet pack update` ou remova
a entrada stale.

O comportamento fica travado pelo teste `TestL4ManifestStale`.

## L5 — nomes fora do padrão (warning)

O L5 olha nomes estruturais fora de kebab-case ASCII. Entram nessa conta o
primeiro nível do config, as pastas do pack e os dirs de skills. Arquivos
com extensão são isentos. Conteúdo de negócio não é descido.

O comportamento fica travado pelo teste `TestL5NamesPTAndNonKebab`.

## L6 — componentes fantasmas (error em sources / warning em docs)

O L6 pega uma menção `gm-*` que não está no registry. A severidade depende
de onde a menção vive. Em `coredata/sources` (o contrato vivo) ela é
**error**. Em docs (prosa histórica) ela é **warning**. A primeira execução
real pegou dez nomes de componentes mal-escritos nas sources do kit
(por exemplo, `gm-task-spec` → `gm-taskspec`) mais `invokes` quebrados do
registry.

O comportamento fica travado pelo teste `TestL6GhostsByContext`.

## L7 — estrutura canônica (error) + L7-size (warning)

O L7 compara o disco com as árvores canônicas declaradas. São três. A raiz
do config declara `agents/`, `skills/`, `profile/`, `packs/`, `plugins/`,
`.golmet/` e os settings da raiz. O state pack declara `pack.yaml` mais
`skills/ agents/ rules/ domains/ accumulation/`, com o `accumulation/`
restrito a `patterns metrics nuances`. O repo do kit declara `coredata/`
incl. `templates/`. Dir desconhecido = finding. O fix é mover ou declarar
exceção.

O `L7-size` avisa quando um agregado do workspace (DATA_MODEL, DECISIONS,
ERROR_CATALOG, GLOSSARY) cresce além dos limiares de quebra declarados.
O lint detecta sem gramática. O plano de split é do `gm-doc`.

O comportamento fica travado pelos testes `TestL7CanonicalStructure`,
`TestL7TemplateDepositFlag`, `TestL7SpecAggregatesUnitaryAndBroken`,
`TestL7SizeWarningsEarlyCandidates` e `TestL7L1Container`.

## L8 — definitivos vs. templates (warning)

Os definitivos do config (AGENTS.md e os perfis) devem manter o **esqueleto
estrutural mínimo** declarado pelos templates do kit, com os blocos
marcadores e as seções canônicas. Conteúdo extra é evolução legítima e
nunca vira finding. Só a **perda estrutural** flaga. Definitivo ausente
(máquina nova antes do setup) = skip silencioso. Template depositado no
config = warning do L7, porque templates vivem no kit (M12).

O comportamento fica travado pelos testes `TestL8StructuralConformance` e
`TestL7TemplateDepositFlag`.

## L9 — schema do registry de stack-templates (error)

Dois registries de stack-templates são lidos em runtime. O materializado do
kit fica em `profile/stack-templates.yaml`. Os da org ficam in-place em
`packs/*/rules/stack-templates.yaml` (pack-first, M15). Ambos devem parsear
como YAML com o schema mínimo. `boilerplate_org` precisa estar presente.
Cada template precisa de `detect`. `description` precisa existir quando
`boilerplate` é setado.

O comportamento fica travado pelos testes `TestL9StackTemplatesSchema` e
`TestL9PackRegistrySchema`.

## L10 — internos dos state packs (error/warning)

Dentro dos state packs em `packs/<id>/`, o L10 confere quatro coisas. As
`rules/*.md` precisam de gatilho explícito no topo, no formato do
`gm-rule-keeper` (H1 + "> Gatilho: AO ...", uma norma por arquivo). As
pastas de patterns precisam seguir a taxonomia EN
(`process|architecture|code|ui|test|data`). O `domains/` precisa de INDEX,
e cada `domains/<domínio>/` precisa de KNOWLEDGE. Working copy com `.git`
sem `pack.yaml` é **error**, porque a fonte da verdade do pack sumiu.
O lint aponta. O escritor canônico corrige (`gm-rule-keeper`,
`gm-pattern-extractor`, `gm-domain-research`).

O comportamento fica travado pelo teste `TestL10PackState` e irmãos.

## L11 — diagramas Mermaid (warning)

O L11 roda uma heurística determinística sem Node. Ele confere o tipo de
diagrama válido na primeira linha significativa (lista declarada),
delimitadores balanceados **por bloco** (o padrão ER de attribute-blocks
abre `{` numa linha e fecha em outra, e julgar por linha quebra sintaxe
válida), aspas em pares, setas com origem e destino, `subgraph`/`end`
pareados e fence fechado. Mermaid quebrado falha o render silenciosamente,
e o mostrador exibe o código cru. O lint torna isso audível.

O comportamento fica travado pelo teste `TestL11Mermaid`.

## L12 — encoding e texto quebrado (error; BOM = warning)

Texto quebrado por encoding é invisível na estrutura e só quebra no render.
Por isso o L12 procura bytes não-UTF-8 (Latin-1/Windows-1252 salvos crus),
replacement character U+FFFD (o conteúdo JÁ está corrompido no arquivo),
acentos com dupla codificação (os pares clássicos "Ã©/Ã£/Ã§", UTF-8 lido
como Latin-1 e regravado), BOM UTF-16 (**error**) e BOM UTF-8 (**warning**,
pois a regra do IMP-096 é sem BOM). Evals ficam fora, porque fixtures podem
conter conteúdo proposital.

O comportamento fica travado pelo teste `TestL12Encoding`.

## L13 — âncoras de idioma (warning)

O L13 sinaliza um link de um `*.pt-br.md` que aponta um destino EN
**quando o par PT existe no disco**. O achado real foi o README PT
navegando para os docs EN. O link resolvia no L1, mas ensinava o idioma
errado. Só docs PT são validados. Um base EN linkando o par PT é legítimo
(badge, cross-links). A remediação troca para o par PT e avisa para conferir
a âncora `#...` no idioma.

O comportamento fica travado pelo teste `TestL13Anchors`.

## L14 — front matter YAML parseável (error)

Um bloco de front matter (`---` na primeira linha até o fechamento `---`)
deve parsear como YAML genérico, sem schema de componente (skills/agents
têm suas regras próprias). O achado real (IMP-013) foi um `titulo: X: Y`
sem aspas. Ele passou por todos os checks e só quebrou no consumidor
(editor), com o erro "Nested mappings are not allowed in compact mappings".
Arquivo sem front matter = skip silencioso (não é erro). Bloco vazio entre
delimitadores = parse válido. Abertura `---` sem fechamento não é front
matter. Os alvos são os mesmos `*.md` do L12 (kit/config/packs; evals e
testdata fora, pois fixtures podem conter conteúdo proposital).

O comportamento fica travado pelo teste `TestL14FrontMatter`.

## A política anti-falso-positivo

Um finding que aponta conteúdo válido treina as pessoas a ignorar o lint.
Toda heurística segue o mesmo princípio. **Falso-positivo é pior que
falso-negativo.** A prova rodou no primeiro dia do L11. Três
falsos-positivos reais (delimitadores por linha vs. o padrão ER de
attribute-blocks, os tokens de cardinalidade do erDiagram e os blocos
`alt...end` do sequenceDiagram) foram pegos na primeira varredura e viraram
correção de heurística **e mais testes de regressão**. Allowlists declaradas
e heurísticas por check vivem no FORMAT §9.1 e no código.

## O contrato normativo

Os checks aplicam o [FORMAT §9.1](/docs/pt-br/format#91-golmet-lint-varredura-estrutural-determinística-read-only).
O lint é o executor. O FORMAT é o contrato. As referências cruzadas ficam
em [commands](/docs/pt-br/reference/commands) (`golmet lint`) e em
[tools](/docs/pt-br/reference/tools) (`gm_lint`).
