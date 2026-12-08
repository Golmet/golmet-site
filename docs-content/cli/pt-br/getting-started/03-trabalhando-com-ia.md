# 03. Trabalhando com a IA

Você já tem o workspace do MeuApp pronto, e vazio de propósito. Neste tutorial a IA
entra em cena. Ao fim, você terá aberto o Opencode no workspace e registrado o
primeiro requisito real com a IA conduzindo o processo.

Até aqui, tudo que o kit fez você poderia ter feito à mão. Era o que todos faziam, e
por isso ninguém fazia. A diferença começa agora. O workspace está preparado para uma
IA trabalhar dentro dele, conduzindo o workflow.

## Abrir o Opencode no workspace

```bash
cd MinhaOrganizacao\MeuApp
opencode
```

O que a IA enxerga ao abrir não é o workspace pelado. O `golmet install --engine
opencode`, rodado no tutorial 00, materializou o workflow completo no config do
engine, o editor que hospeda a IA. Ao abrir no workspace, o engine carrega o que
segue.

- O **`AGENTS.md`**, a página do workflow que a IA lê primeiro. Ela descreve os
  primários por domínio, ou seja, quem conduz requisitos, quem conduz documentação e
  quem conduz desenvolvimento. Também traz as skills `gm-*` por gatilho, no estilo AO
  elicitar requisitos, leia isto, as regras da organização e o roteador de
  conhecimento.
- A **arquitetura de delegação**. A IA sabe que a `gm-req` é quem conduz a descoberta
  de negócio, que a `gm-dev` coordena implementação com executores e QA, e que nada
  edita o `REQUIREMENTS.md` sem passar pelo ciclo de requisito.

É por isso que o modo recomendado é FULL com Opencode. No FULL, as 93 componentes do
workflow ficam instaladas no engine, entre agents, skills, perfis e templates. Com o
perfil essencial, as 16 skills BASE vivem versionadas na zona `.golmet/` do
workspace. Nesse caso, o workflow funciona em qualquer engine, com o subconjunto
base.

## O primeiro requisito, com a IA

O cliente pediu uma confirmação de vaga. *"O agendamento precisa de confirmação de
vaga. O cliente reserva, tem 15 minutos para confirmar, senão a vaga libera."* João,
o dev, abre o Opencode e conversa.

> "Precisa entrar o requisito de confirmação de vaga no MeuApp. Reserva com janela de
> 15 minutos para confirmar."

A skill `gm-clarify` entra. Ela não engole o pedido, e sim questiona. Qual a política
de no-show? O que acontece com o pagamento se a vaga liberar? O 15 minutos conta de
qual marco? Cada ambiguidade vira uma pergunta com score. O que o cliente confirma
vira requisito. O que fica em aberto vira PEND, uma pendência com follow-up datado.

Quando o score fecha, a `gm-req` escreve a seção no `REQUIREMENTS.md`.

```markdown
## RN-001 — Agendamento com confirmação de vaga

estado: confirmed

O cliente confirma a reserva em até 15 minutos ...
```

A seção nasce com estado `confirmed`, porque veio do dono do produto. Quando o código
implementar, o estado sobe para `active` com evidência, o trio arquivo, linha e hash
do commit.

## O ciclo real

A partir daí a jornada segue sozinha. O próximo tutorial,
[04. O ciclo de uma feature](/docs/pt-br/getting-started/04-o-ciclo-de-uma-feature),
atravessa uma feature inteira, do requisito à entrega, com cada documento aparecendo
no momento em que ele é criado. O mapa completo de quem nasce de quem está em
[docs/concepts/artefatos](/docs/pt-br/concepts/artefatos).

O que importa aqui é que a IA não inventa o processo. Ela o executa. As skills têm
contrato, definido no FORMAT §10. Elas sabem o que podem escrever, o que precisa de
confirmação do operador e quando degradar. O estado do projeto continua sendo
declarado em documentos que humanos leem. A IA é o motor, não o dono.
