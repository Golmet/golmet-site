# O que o Golmet faz, na prática

O Golmet organiza tudo em dois níveis, a **Organização** e o projeto. O
analista abre a pasta da empresa e roda `golmet init`. Nasce a
**Organização**, o `golmet.yaml` que declara os produtos, a constituição
e o índice. Dentro dela ele cria o projeto de um produto, que nasce com os
documentos certos já no lugar. O `PROJECT_CHARTER.md` declara o que o
produto é, e o `REQUIREMENTS.md` traz as regras de negócio, uma por
seção, cada uma com estado e dono.

Nem todo projeto começa do zero. Quando o sistema já existe em produção,
com histórico, a jornada começa pela **engenharia reversa**. O GOLMET
congela o código-fonte e o transforma em verdade documentada, isto é,
modelos, contratos e regras de negócio. Toda afirmação carrega o arquivo,
a linha e o hash. O kit então semeia a fila de candidatos e entrega a
você a leitura guiada do legado, para você planejar o workflow novo sobre
a verdade documentada e não sobre a memória do modelo. Veja [engenharia
reversa](/docs/pt-br/concepts/reverse).

Então o ciclo diário começa. O cliente pede a feature "agendamento com
confirmação de vaga", e o requisito entra no REQUIREMENTS como uma seção
`## RN-001 — ...`. Cada regra carrega **evidência**, isto é, o arquivo, a
linha e o hash do código que a implementa. Dali em diante a spec técnica
desce para `specs/`, a task para `delivery/`, e o código sai.

Antes de qualquer merge, alguém roda `golmet validate`, e o kit faz três
conferências. A regra RN-001 aponta para código que existe? O hash bate
com o HEAD? A spec está desatualizada? O que divergiu aparece e não
mergeia.

Quando o projeto termina, o que sobra não é um Word esquecido. É um
**pacote de conhecimento** com o que o trabalho produziu. Ele guarda as
normas de como aquela organização trabalha, os padrões que os projetos
revelaram e a fundação de domínio pesquisada. O próximo projeto começa
com tudo isso já carregado.

**IA em todo o ciclo.** O Golmet não é um validador solitário. Ele vem
com um workflow de skills `gm-*` que a sua IA executa. A IA elicita os
requisitos com você, escreve a spec, escreve o código com testes verdes
contra a spec aprovada e revisa o código contra essa mesma spec. A
documentação deixa de ser o que ninguém tem tempo de fazer.
