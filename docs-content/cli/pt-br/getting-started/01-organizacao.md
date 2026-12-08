# 01. Criar a Organização

Você já entendeu por que o Golmet existe. Agora vem o primeiro passo de mão na massa.
Ao fim deste tutorial, você terá uma Organização criada, versionada em Git e
registrada no catálogo do kit.

A Organização é a raiz que agrupa os produtos da empresa. É dentro dela que os
workspaces de produto nascem, o conhecimento compartilhado se acumula e as normas de
como o time trabalha ganham um lar. É ela que faz o Golmet ser mais do que um
validador solto. O conceito completo está em
[docs/concepts/organization](/docs/pt-br/concepts/organization). Aqui você segue o
passo a passo na tela.

## O wizard, tela a tela

Crie a pasta da empresa e rode o comando de inicialização.

```bash
mkdir MinhaOrganizacao && cd MinhaOrganizacao
golmet init
```

O `golmet init` sem flags é sempre interativo. O kit nunca cria nada sem perguntar.
O wizard abre com a tela abaixo.

```
◆ O que inicializar? (↑/↓ move · enter confirma · esc cancela)

>   Organização a raiz que agrupa os workspaces
    Workspace-produto dentro de uma Organização existente projeto novo dentro da raiz
    Workspace-produto raiz livre projeto novo independente

Organização é a raiz da empresa que agrupa os workspaces. Crie-a se você está
estruturando a empresa — os produtos nascem dentro dela.
```

Cada opção vem com uma descrição curta ao lado. A linha debaixo muda conforme o
cursor navega. É a descrição do item ativo, entregue no momento em que você precisa
dela.

Navegue até **Organização** e dê enter. O wizard pergunta o nome, e deixar vazio usa
o nome da pasta atual. Depois vem o Resumo.

```
Resumo:

  tipo:      Organização (container: true)
  raiz:      C:\empresa\MinhaOrganizacao
  arquivos:  golmet.yaml · CONSTITUTION.md · INDEX.md

◆ Confirmar e criar? (ENTER confirma · n volta a editar · esc cancela)
```

ENTER cria. A tecla `n` volta ao passo anterior, com o valor digitado pré-preenchido.
`esc` cancela tudo sem criar nada, em qualquer passo.

## O que cada arquivo criado guarda

O kit criou três arquivos, cada um com um papel na jornada.

- **`golmet.yaml`** é o manifesto da Organização. É aqui que o kit sabe que aquilo é
  uma org, pelo `container: true`. O mesmo arquivo declara o modelo de versionamento,
  o `versioning: org-repo`, em que a org é o repositório e os produtos são pastas
  dela. E lista os produtos existentes, hoje vazios no `products: []`.
- **`CONSTITUTION.md`** guarda os princípios da organização. É o registro do que é
  inegociável no jeito de trabalhar. Nasce como rascunho para editar e vira documento
  vivo.
- **`INDEX.md`** é a navegação da org, o índice dos produtos e documentos.

Existe um quarto arquivo, criado sem anúncio. O **`.gitignore`** protege a zona de
trabalho do kit, a pasta `.golmet/` onde ficam checkpoints e históricos. No modelo
`org-repo`, essa zona nunca é versionada.

## O versionamento é o passo que é seu

A Organização nasceu pronta para ser o seu repositório de versionamento. Os produtos
futuros nascem como pastas dentro dela e versionam no repo dela, no modelo
`org-repo`. O kit criou a estrutura e o `.gitignore`. O Git em si é operação sua.

```bash
git init
git add -A
git commit -m "organização criada — produtos a seguir"
```

O `.gitignore` já criado protege a zona `.golmet/` do versionamento. A partir daqui,
a org é um repo como qualquer outro. A diferença é que cada pasta de produto
versionada nela carrega o workflow inteiro dentro.

## O catálogo global

O wizard não mostrou, mas a Organização acabou de ser registrada no catálogo global
do kit, no arquivo `~/.golmet/organizations.json`. Na próxima vez que alguém criar um
produto e escolher dentro de uma Organização existente, a lista mostra as
organizações do catálogo com o caminho ao lado. Ninguém digita caminho. O
`golmet.yaml` da org é a fonte da verdade. O catálogo é só a conveniência do wizard.

## O que vem depois

A Organização vazia não faz nada sozinha. O próximo passo é o primeiro produto nascer
dentro dela, no tutorial
[02. Criar o projeto](/docs/pt-br/getting-started/02-projeto).
