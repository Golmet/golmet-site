# 00. Por que o Golmet existe

Esta página abre a jornada. Ela mostra o problema que o Golmet resolve e o que muda
no seu dia a dia com o kit instalado. Ao fim da leitura, você decide se vale seguir
os tutoriais seguintes, que criam uma Organização e um projeto de verdade na sua
máquina.

## O problema que você já conhece

Todo projeto começa bem alinhado. Alguém escreve os requisitos, alguém desenha a
arquitetura, o time acerta o escopo. O prazo aperta e a rotina vence. O requisito
muda numa conversa de corredor e ninguém atualiza o documento. O desenho aprovado
fica duas sprints atrás do que o código faz. Meses depois, a documentação é um museu
de coisas que já não são verdade, e o time para de olhar para ela.

Imagine o **MeuApp**, um produto de agendamento. Os requisitos moram num Word, as
decisões importantes vivem espalhadas em mensagens e o código cresceu sem ninguém
saber quais regras de negócio estavam implementadas. Um cliente pergunta por que a
confirmação de vaga funciona assim. A resposta existe na cabeça de uma pessoa. E
pessoas saem de férias, trocam de empresa e esquecem.

## Por que isso acontece

O problema não é falta de vontade de documentar. Documentar não compete enquanto
for um esforço separado do código. O documento sempre perde prioridade para a
entrega. E sempre apodrece enquanto ninguém verifica se ele continua verdade.
Ferramentas bonitas de documentação não resolvem isso. Elas só mudam o lugar onde o
museu fica.

## O que muda com o Golmet

O Golmet ataca os dois lados de uma vez.

Primeiro, a documentação passa a ser verificada por máquina. O kit segue um contrato
chamado FORMAT v1. Cada regra de negócio é uma seção de documento com estado e dono.
Cada seção carrega evidência, que é o trio arquivo, linha e hash do código que
implementa a regra. O comando `golmet validate` confere tudo isso a cada execução.
Documentação velha deixa de ser chato e vira um finding, um apontamento que bloqueia
o merge.

Segundo, a IA executa o trabalho que ninguém tinha tempo de fazer. O Golmet não é só
o validador. Ele traz um workflow de skills, que são instruções especializadas que a
sua IA executa dentro do editor. Os nomes delas começam com `gm-`. É a IA que conduz
a elicitação, a conversa que extrai requisitos do dono do produto. É a IA que escreve
a spec técnica, a especificação que traduz regra em comportamento e contrato. É a IA
que revisa o código contra a spec antes do merge. Escrever documentação deixa de ser
esforço heroico de fim de sprint e vira subproduto do próprio desenvolvimento.

## O ciclo na prática

Com o Golmet instalado e o Opencode aberto no workspace, a pasta de trabalho do
produto, o ciclo anda assim.

- Você descreve o requisito em português. A skill `gm-clarify` questiona as
  ambiguidades e a `gm-req` transforma o pedido em seção de requisito com score,
  estado e dono.
- A partir do requisito, a skill `gm-taskspec` gera a análise funcional e a técnica.
  O delivery nasce com as tasks, as unidades de trabalho que o time executa.
- Quando o código sai, a skill `gm-dev-qa` roda a suíte e o `golmet validate` confere
  se o código bate com a spec. Tudo que divergiu aparece com a remediação.

O **operador**, dono da **MinhaOrganizacao**, viu esse resultado no MeuApp. Quando o
cliente pergunta por que a confirmação de vaga funciona assim, a resposta é uma seção
de requisito com evidência apontando para o código. Ela está correta porque a máquina
confirma a cada validação.

## Por onde começar

A jornada continua nos tutoriais seguintes.
[01. Criar a Organização](/docs/pt-br/getting-started/01-organizacao) ·
[02. Criar o projeto](/docs/pt-br/getting-started/02-projeto) ·
[03. Trabalhando com IA](/docs/pt-br/getting-started/03-trabalhando-com-ia) ·
[04. O ciclo de uma feature](/docs/pt-br/getting-started/04-o-ciclo-de-uma-feature) ·
[05. O que sobra no fim](https://github.com/Golmet/golmet-cli/blob/main/docs/getting-started/05-maturidade-e-conhecimento.md).
