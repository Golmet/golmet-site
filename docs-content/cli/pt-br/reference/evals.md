
# O sistema de evals (golden set)

Toda skill pode quebrar sem ninguém perceber, e o diretório `evals/` existe
para impedir isso. Ele é o corpus de regressão do kit. Cada skill carrega
fixtures que fixam o comportamento esperado dela em cenários reais. A
avaliação é **determinística em Go** (`internal/core/eval`). O mesmo código
valida toda execução, sem juiz LLM.

## Anatomia da fixture

```
evals/gm-<skill>/fixture-N/
  input/            # o estado do workspace ANTES da skill rodar (obrigatório)
  criteria.yaml     # os checks (obrigatório) — validados pelo checador Go
  output-expected/  # o estado final golden (opcional — veja fixtures negativas)
```

O fluxo é simples. A skill é invocada contra o `input/`. O checador valida
o workspace resultante contra o `criteria.yaml`. A suíte Go
(`corpus_selfscore_test.go`) reforça o contrato. **Toda fixture deve fechar
self-score PASS**, e os checks valem contra o `input/` sobreposto pelo
`output-expected/`.

As **fixtures negativas** cobrem cenários de aborto/erro. Elas omitem o
`output-expected/` de propósito e declaram `mode: manual`. Os checks afirmam
o que **não** pode existir (`not_file_exists`, `not_contains`) contra o
estado puro do input.

Uma fixture que ainda não fecha self-score carrega `.self-score-skip`,
sempre **com o motivo em uma linha**. Marcador vazio falha a suíte.

## Os tipos de check

| Tipo | Afirma |
|---|---|
| `file_exists` / `not_file_exists` | artefato existe / não pode existir |
| `dir_has_files` | diretório não vazio |
| `contains` / `not_contains` | padrão presente / ausente no arquivo |
| `section_exists` | seção markdown (`## Título`) presente |
| `section_order` | seções na ordem declarada |
| `id_sequence` | IDs na sequência do regex (`allow_gaps` suportado) |
| `cross_ref` | IDs citados num arquivo rastreiam às sources declaradas |
| `line_count_range` | tamanho do arquivo entre min/max linhas |
| `table_has_columns` | tabela markdown declara as colunas esperadas |
| `no_todos` | nenhum TODO/FIXME no artefato |
| `frontmatter_valid` | front matter YAML parseia |
| `mermaid_valid` | bloco Mermaid não quebrado |
| `reference_match` | conteúdo casa com a referência declarada |

A severidade é `error` (bloqueia) ou `warning` (registra).

## Como rodar

- **Check determinístico.** Rode `golmet eval <fixture-dir> --workspace <workspace>`
  e o `criteria.yaml` é aplicado contra o workspace. A flag `--json` devolve
  saída de máquina.
- **Regressão dirigida por agent.** A skill `gm-skill-eval` (ou a tool
  `gm_eval` MCP) invoca a skill alvo contra o `input/` e pontua o output com
  o mesmo checador, gravando um `EVAL_REPORT_*.md`.
- **CI.** A suíte Go (`go test ./...`) roda o selftest do checador mais o
  **corpus self-score** sobre a árvore `evals/` inteira. Erro de autoria de
  fixture quebra o build, sem agent nenhum.

## golden-human

O `evals/golden-human/` guarda casos **mantidos por humanos**, coletados de
incidentes reais. Ele é a proteção contra circularidade, o agent dando nota
para o próprio dever de casa. Agents nunca escrevem lá. Veja o
[README](https://github.com/Golmet/golmet-cli/blob/main/evals/golden-human/README.md).
