# 02. Criar o projeto dentro da Organização

Você já tem a Organização criada e versionada. Neste tutorial, o primeiro produto
ganha vida dentro dela. Ao fim, você terá o workspace do **MeuApp**, com os documentos
e as pastas que sustentam o workflow inteiro.

Um workspace-produto é a unidade onde o trabalho acontece. Os requisitos vivem nele,
as specs, as especificações técnicas, descem nele e o delivery anda nele. O conceito
completo está em
[docs/concepts/organization](/docs/pt-br/concepts/organization).

## O wizard de novo, agora dentro da org

```bash
cd MinhaOrganizacao
golmet init
```

O wizard abre de novo com uma diferença. O diretório atual é uma Organização, então a
segunda opção ganha vida.

```
◆ O que inicializar? (↑/↓ move · enter confirma · esc cancela)

    Organização a raiz que agrupa os workspaces
>   Workspace-produto dentro de uma Organização existente projeto novo dentro da raiz
    Workspace-produto raiz livre projeto novo independente
```

O cursor já está na opção de workspace dentro da org, que foi a última usada. O
wizard também já sabe que a raiz é uma Organização. Confirme com enter.

```
◆ Escolha a Organização (↑/↓ move · enter confirma · esc cancela)

  1. MinhaOrganizacao — C:\empresa\MinhaOrganizacao
  2. Outra — caminho manual — a Organização não está no catálogo
```

A lista vem do catálogo global, e a org criada no tutorial 01 já está lá. Dê enter na
MinhaOrganizacao. O wizard pergunta o nome do produto. Digite **MeuApp**. Depois vem o
Resumo, o ENTER e a criação.

```
produto MeuApp inicializado em C:\empresa\MinhaOrganizacao\MeuApp — 9 criado(s), 0 pulado(s)
container atualizado: products: [MeuApp]
modelo de versionamento da organização: org-repo
produto SEM .golmet/ própria — a zona do kit é a da organização (org-repo)
```

As linhas de saída valem a leitura. O `products: [MeuApp]` é a org reconhecendo o
filho. O modelo de versionamento `org-repo` diz que a org é o repositório e o MeuApp
é uma pasta versionada nela, sem `.gitignore` próprio. E o produto nasce sem zona de
kit própria, porque a zona `.golmet/` é a da organização, compartilhada. O conceito
completo está em [docs/concepts/layers](/docs/pt-br/concepts/layers).

## O que nasceu no MeuApp, e o papel de cada documento

Foram cinco documentos e três pastas. Cada um é um personagem da história que vem
pela frente. O mapa completo dos artefatos está em
[docs/concepts/artefatos](/docs/pt-br/concepts/artefatos).

- **`golmet.yaml`** é o manifesto do workspace. O kit lê daqui que aquilo é um
  workspace, e não uma org, e que o formato em vigor é o FORMAT v1.
- **`PROJECT_CHARTER.md`** é o charter, o documento que declara o que o produto É.
  Nome, dono, propósito e os repositórios de código. Ele é a semente de tudo que vem
  depois, porque é o primeiro documento da DAG, o grafo de dependência entre
  documentos. Todos os outros descendem dele de um jeito ou de outro.
- **`REQUIREMENTS.md`** guarda as regras de negócio. Nasce vazio e é o documento que
  mais cresce. Cada requisito vira uma seção `## RN-001 — título` com estado, que
  evolui de `draft` para `confirmed` e depois `active`, e com evidência. É aqui que o
  cliente valida.
- **`CHANGE_REQUESTS.md`** e **`DECISIONS.md`** registram mudanças de escopo e
  decisões técnicas. Esses dois registros têm documentos próprios porque são o que o
  time vai reler quando perguntar por quê.
- **`reverse/CANDIDATES.md`** é a fila de conhecimento candidato. Em projetos
  brownfield, aqueles que nascem sobre código legado que já existe, cada descoberta
  entra aqui.
- **`specs/`** e **`delivery/`** são as pastas criadas. A análise técnica desce na
  primeira. As features andam na segunda.
- **`golmet.index.json`** é o baseline do índice de estados. A máquina de validação
  compara o estado declarado nos documentos contra esse cache gerido pelo kit.

## O que vem depois

O workspace está pronto, e vazio de propósito. A vida começa quando a IA entra, no
tutorial
[03. Trabalhando com a IA](/docs/pt-br/getting-started/03-trabalhando-com-ia).
