# 04. O ciclo de uma feature

Você registrou a RN-001 com a IA no tutorial anterior. Neste tutorial você acompanha
UMA feature do começo ao fim, a confirmação de vaga do MeuApp. Ao fim, você terá
visto o ciclo completo de entrega, do requisito confirmado até o validate verde, com
cada documento nascendo no seu momento.

É a melhor forma de entender a arquitetura de artefatos do Golmet. Não como um
diagrama, mas como uma sequência de trabalho. O mapa de referência, com a tabela
completa de quem alimenta quem, está em
[docs/concepts/artefatos](/docs/pt-br/concepts/artefatos).

## 1. O requisito já está no REQUIREMENTS

Pelo tutorial 03, a RN-001 nasceu no `REQUIREMENTS.md` do MeuApp com estado
`confirmed`. Esse é o ponto de partida de tudo. A regra de negócio é a âncora, o
documento ao redor do qual spec, task e código se organizam.

## 2. A spec técnica desce para o analysis

No Opencode, João pede a spec da RN-001. A skill `gm-taskspec` faz duas coisas, nesta
ordem.

- A **análise funcional** traduz o que a regra significa em comportamento, com os
  critérios de aceitação no formato dado, quando, então.
- A **análise técnica** diz como a regra vira código, com entidades afetadas,
  endpoints e contratos.

Ela cria a pasta `analysis/RN-001 — Agendamento com confirmação de vaga/` com os dois
documentos, mais o arquivo de Feature em `delivery/`. A feature nasce com
`anchor: RN-001`, o vínculo formal. Esta feature existe PARA esta regra. Uma feature
com âncora PEND é erro bloqueante, o portão H1 do FORMAT. Nunca se implementa o que
não foi confirmado.

## 3. As tasks entram no delivery

Dentro da Feature, as tasks descrevem o trabalho com estado e dono. Os títulos
seguem o padrão `### RN-001-1`, `RN-001-2` e assim por diante. É daqui que a
implementação parte. A `gm-dev` pega a task, delega ao executor de código, e o QA
independente roda a suíte.

## 4. O código sai, e a evidência nasce

O executor implementa a confirmação de vaga. No commit, a evidência é registrada na
RN-001, no formato `[BPro-API/src/Agendamento.cs:88 @a1b2c3d]`, com o arquivo, a
linha e o hash. Este é o momento em que a documentação para de ser promessa. A regra
agora APONTA para o código.

## 5. A validação fecha o ciclo

```bash
golmet validate
```

O kit confere tudo de uma vez. A RN-001 aponta para código que existe? É a checagem
H7. O hash é o HEAD atual, ou a evidência está stale, desatualizada? É a checagem S2.
A feature está pronta e a RN está ativa? É a H3. O índice de estados bate com a
prosa? É a H8. As referências cruzadas resolvem? É a H10. Tudo verde.

```
ok — workspace conforme (FORMAT v1) — contexto: workspace-produto
0 erro(s), 0 aviso(s) — 57 arquivo(s), RN 14, PEND 1, CR 2, ADR 5, CAND 0, Feature 6, Task 21, Spec 12
```

O `golmet lint`, a varredura estrutural L1–L10, também passa limpo. As referências da
doc resolvem, os nomes estão no padrão e nada fica órfão.

Se algo estivesse divergindo, como uma evidência stale ou uma spec sem a razão de
mudança, o validate apontaria com a remediação. Ele diz o que corrigir e qual skill é
a responsável. A IA corrige o que o lint aponta, e o lint carrega o estado.
([docs/concepts/self-governing](/docs/pt-br/concepts/self-governing))

## 6. A entrega

A task sobe para `done`, a feature para `done`, e a RN-001 fica `active` com evidência
consolidada. O `golmet status` mostra o quadro abaixo.

```
RN: 14 (12 active · 1 confirmed · 1 draft) · PEND: 1 · CR: 2 · Feature: 6 (5 done · 1 in progress)
```

E é isso, o ciclo completo. Quando o cliente perguntar por que a confirmação de vaga
tem 15 minutos, a resposta não está na cabeça de ninguém. Está na RN-001, com a spec
que a detalha, a feature que a implementou e o código que ela aponta.

O fim da história de um projeto não é o lixo, e sim o tutorial
[05. O que sobra no fim](/docs/pt-br/getting-started/05-maturity-and-knowledge).
