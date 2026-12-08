

# A prateleira `profile/` e as normas

No config do engine, o `~/.config/opencode` do operador, existe uma pasta que separa dois mundos que costumam se misturar. De um lado ficam os recursos de operação que a IA lê. De outro ficam os dados que são só seus. A prateleira `profile/` é a resposta do kit à pergunta de onde a IA busca o contexto de operação sem eu expor dado pessoal.

## O que mora lá

Dois tipos de conteúdo, com donos diferentes.

Os **recursos kit-canônicos** são escritos pelo kit e geridos pelo manifest de conteúdo. Entram aqui o registry de boilerplates por stack (`profile/stack-templates.yaml`, que o `gm-stack-boilerplate` usa para scaffoldar projetos novos) e as integrações, como a referência do Context7 (ver [context7.md](/docs/pt-br/concepts/context7)).

Os **definitivos pessoal-por-design** são o `profile/client-profile.md` (a org, os produtos, as preferências do cliente) e o `profile/operator-profile.md` (quem você é, papel, e-mail). Eles **nunca são versionados**. O `personal.json` designa o que é pessoal, e o kit não os rematerializa. O comando `golmet template <client-profile>` emite o esqueleto para você preencher. Templates vivem no kit, e o config carrega só os definitivos.

## As normas, o jeito da casa com gatilho

As **normas** documentam o jeito da casa, como a MinhaOrganizacao faz deploy e como um repo novo é criado. Elas não moram no config, e sim IN-PLACE no state pack da org (`packs/<id>/rules/`), **uma norma por arquivo**, no formato canônico do `gm-rule-keeper`, com um título e um **gatilho explícito** no topo.

```
# Deploy da MinhaOrganizacao

> Gatilho: AO criar um pipeline de deploy, leia este arquivo
```

O gatilho é o que torna a norma viva. O AGENTS.md do workflow indexa as normas por gatilho, e a IA as lê **no momento do trabalho**. Quando vai criar o pipeline, o gatilho dispara e a norma chega ao contexto. Não é documentação para reler, e sim documentação que chega na hora certa.

O ciclo funciona assim. Você edita o working copy do pack e roda `golmet pack publish` (commit + push). A equipe roda `golmet pack update` e herda. O kit nunca descarta acumulação local, pois o aprendizado de quem opera é ativo da organização. O ecossistema completo está em [knowledge.md](/docs/pt-br/concepts/knowledge).
