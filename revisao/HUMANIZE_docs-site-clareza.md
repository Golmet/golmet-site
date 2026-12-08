# HUMANIZE — docs golmet-site (reescrita do zero, EN + PT-BR)

> Data: 2026-12-07 · Modo: clareza (base primária) + neurociencia-atencao-leitor (apoio)
> Leitor pretendido: dev técnico se deparando com a documentação do GOLMET pela primeira vez (declarado pelo operador)
> Fundação: clareza-textual v1.0.0 + neurociencia-atencao-leitor v1.0.0 (válidas até 2027-05-30)
> Diretrizes do operador nesta passada: prosa corrida com ZERO dois-pontos `:` e ZERO travessão/hífen-de-pausa `—`; páginas REESCRITAS DO ZERO (reinterpretadas, não editadas frase a frase); linguagem explicativa de máxima clareza e simplicidade.

## Resumo

Reescrita completa em 2 ondas, 8 lotes paralelos, 75 arquivos do site + 2 READMEs do golmet-cli (fonte durável, espelhada nas 16 páginas geradas). Cada página reinterpretada para o leitor de primeira viagem — novo texto, nova exposição, jargão definido na primeira aparição, exemplo concreto para toda abstração, resposta antes de nuance. Verificação mecanizada por lote com zero `:`/`—` residual em prosa. Pipeline regenerado (80 páginas, strict ok), metas ok (84 páginas).

## O que mudou na prática

- **Jornada declarada** — cada página de getting-started abre dizendo onde o leitor está na jornada e o que terá ao fim
- **Problema do leitor primeiro** — aberturas partem da pergunta/perda dele (doc que apodrece, memória do modelo que envelhece, qual combinação escolher) antes do inventário
- **Jargão glossado no ponto de uso** — engine, workspace, MCP, evidência, PEND, brownfield, DAG, raw/cooked, patlet, corpus/fixture, self-governing
- **Exposição reconstruída** — cadeias de documentos narradas em elos, catálogos transformados em prosa com verbo, sentenças-monstro divididas, antecedente único em toda referência
- **Português natural** — calcos eliminados (stale → desatualizada, grammar → gramática, enforcement → aplicar)
- **Regra de pontuação** — prosa sem `:` e `—` em todos os arquivos; restantes verificados como exceção (code blocks/spans, tabelas/catálogo, links, citações literais do CLI)

## Preservado (fato técnico intacto)

Comandos, flags, IDs (RN/PEND/IMP/ADR/H1-H10/S1-S5/L1-L14/M12/KE/CAND/DR), números e versões, paths, evidências `[arquivo:linha @hash]`, tabelas e catálogos (byte a byte), code blocks, diagramas ASCII, links e âncoras da jornada, títulos ADR-XXX (registros imutáveis), entradas IMP do log (ADR-009), títulos H2 do README (API do pipeline de sync), releases.md (gerado do CHANGELOG).

## Verificação final

- Checklist dos modos aplicado à reescrita por lote — OK (varredura mecanizada de resíduos)
- Leitura simulada do leitor pretendido — jornada navegável, cada página autossuficiente, conceitos definidos antes do uso
- Fórmula de legibilidade usada como triagem; validação real é com leitor do público-alvo (P-10)

## Pendências factuais para decisão do operador (não alteradas)

1. lint.md (en/pt-br) — H1 diz L1-L13, tabela inclui L14
2. tools.md — prosa cita 15 tools e `gm_pack_publish`, tabela tem 14 (nota: pt-br/tools.md diz 15 na moldura)
3. KE-001 — Workaround "a fazer" vs Status "resolvido (IMP-117)"
4. glossary pt-br — seção `## N` depois de `## O`
5. `feat!!:` na tabela de bump de versioning pt-br (provável typo de `feat!:`)
6. IMP-055 com valor truncado no workflow-improvements pt-br
7. patterns não tem par pt-br (manifest `hasPt: false`)
8. Títulos de ADR e headings de catálogo (`## L1 — …`) mantêm `—` por serem registros/convenção — mudar cria drift com a fonte do kit
9. Ao publicar os READMEs em `main` do golmet-cli, re-rodar `npm run cli-docs:fetch` no site para sincronização oficial

## Relatório anterior

A passada de humanização (edição incremental) que precedeu esta reescrita está descrita no histórico do git da branch `docs/review`; este relatório substitui o estado anterior.
