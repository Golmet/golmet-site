

# As camadas de conteúdo

A primeira pergunta de quem adota o kit é simples. De onde vem o que a minha IA carrega? A resposta é uma escala de quatro camadas, da mais fraca para a mais forte.

**L0 embedded** é o BASE mínimo dentro do binário, que funciona offline. **L1 FULL** são as 93 componentes do workflow, embarcadas. **L2 packs** são os overlays da organização e os state packs de conhecimento. **L3 local** são as criações do operador. Quando duas camadas fornecem o mesmo componente, a precedência é **local > pack > full > base**. O seu ajuste fino vence, o embutido perde.

## Os dois perfis e a escolha do operador

O perfil aparece quando o operador roda `golmet install --engine opencode`, como no tutorial [00](/docs/pt-br/getting-started/00-por-que-golmet), e o wizard pergunta qual ele quer.

O `essencial` instala L0+BASE na zona `.golmet/` do workspace. O kit fica versionado no repositório do projeto, e a equipe herda ao clonar. Esse perfil funciona em qualquer engine agêntico.

O `completo` materializa o L1 FULL no engine. As 93 componentes (agents, skills, perfis, templates) vivem no OpenCode. É o modo recomendado, porque nada falta, e a IA entra no workspace com o workflow inteiro.

Customização local em arquivo gerido é detectada e **preservada**. O manifest de conteúdo sabe a proveniência e o SHA-256 de cada arquivo. Sobrescrever o que o operador modificou exige `--force` explícito.

## A zona `.golmet/` muda de papel

A mesma pasta do kit tem semânticas distintas conforme o contexto, e isso não é acidente, é o design.

No **workspace-produto**, a `.golmet/` é o kit versionado do repositório (DR-008). No **config do engine**, é o estado do kit, com o manifest de conteúdo e o personal.json. Na **Organização `org-repo`**, é a zona de trabalho gitignored, com checkpoints em `meetings/` e histórico em `migrations/`. A exceção versionada é a `.golmet/skills/`, quando o essencial da org roda na raiz (ver [organization.md](/docs/pt-br/concepts/organization)).

Na prática do MeuApp, o produto não carrega zona própria, porque a zona é da MinhaOrganizacao. Se amanhã a org migrasse para `produtos-repo`, cada produto ganharia a sua própria zona. O `init --into` entrega o modelo declarado, com o detalhe em [docs/reference/commands.pt-br.md](/docs/pt-br/reference/commands).
