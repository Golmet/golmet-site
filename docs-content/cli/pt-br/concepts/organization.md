

# Organização, workspaces e versionamento

Quando o operador criou a MinhaOrganizacao no tutorial [01](/docs/pt-br/getting-started/01-organizacao), o Golmet fez a pergunta que define a estrutura de tudo. O que inicializar? A resposta cria uma **Organização**, a raiz que agrupa os workspaces. Ela guarda os princípios (`CONSTITUTION.md`), a navegação (`INDEX.md`) e o manifesto dos produtos (`products:`). A Organização não roda o pipeline de requisitos, porque o pipeline vive nos workspaces.

## Os dois modelos de versionamento

A decisão que muda a estrutura de cada produto é o `versioning:` no `golmet.yaml` da org. A MinhaOrganizacao usa `org-repo`. Nesse modelo, **a organização inteira é um repositório Git**, e o MeuApp é uma pasta versionada dentro dela. O `.gitignore` é da raiz da org (o `init --org` o cria), e a zona do kit (`.golmet/`) é da raiz, compartilhada. O produto nasce enxuto, sem zona própria e sem `.gitignore` próprio, porque o versionamento da org já cobre.

O outro modelo é o `produtos-repo`, o clássico do FORMAT (DR-008). Cada produto é um repositório próprio, com a sua `.golmet/` versionada, o kit desse repo que a equipe do produto herda ao clonar, e o `.gitignore` de cada um. O kit trata containers criados antes do campo existir como `produtos-repo`, o default retroativo.

Na prática, o `init --into` lê o modelo declarado e entrega o produto do jeito certo, reportando qual aplicou, como em "modelo de versionamento da organização: org-repo". A zona `.golmet/` muda de papel conforme o contexto, versionada no workspace-produto, estado no config do engine, zona de trabalho no container. O detalhe está em [layers.md](/docs/pt-br/concepts/layers).

## O catálogo e a verdade

As organizações que o kit cria (ou adota) entram no **catálogo global** (`~/.golmet/organizations.json`). O wizard usa o catálogo para listar as orgs quando alguém cria um produto. O invariante é que **o `golmet.yaml` da org é a fonte da verdade**, com a estrutura e o `products:`. O catálogo é conveniência.

Quando o validate roda num container, ele valida a declaração. Produto declarado sem diretório é falha. Diretório de produto fora do products é aviso. A org e o disco precisam contar a mesma história.

## A regra de scoping

Uma pergunta prática que a estrutura responde é onde gravo este artefato. A regra é uma só, e o lugar é o workspace do assunto.

Assunto de produto, como uma RN ou uma spec, grava no workspace-produto. Assunto transversal da org, como o checkpoint de uma reunião ou o histórico de migração, grava na zona de trabalho `.golmet/` da org, gitignored, porque é trabalho do kit, não conteúdo da empresa. E o que não encaixa em nada nasce na zona de trabalho e é promovido por decisão, nunca solto na raiz.
