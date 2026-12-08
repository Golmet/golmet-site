
# The eval system (golden set)

`evals/` is the kit's regression corpus, the body of cases that proves a
change broke nothing. Each skill carries fixtures. A fixture is a small
snapshot of a workspace plus a checklist that pins the skill's behavior
against one real scenario. The checker is **deterministic Go**
(`internal/core/eval`), so the same code validates every run with no LLM
judge in the middle.

## Fixture anatomy

```
evals/gm-<skill>/fixture-N/
  input/            # the workspace state BEFORE the skill runs (required)
  criteria.yaml     # the checks (required) — validated by the Go checker
  output-expected/  # the golden final state (optional — see negative fixtures)
```

The skill is invoked against `input/`, and the checker validates the
resulting workspace against `criteria.yaml`. The Go suite
(`corpus_selfscore_test.go`) enforces one contract over the whole corpus.
**Every fixture must self-score PASS**, meaning the checks hold against
`input/` overlaid with `output-expected/`.

**Negative fixtures** cover abort and error scenarios. They omit
`output-expected/` on purpose and declare `mode: manual`. Their checks
assert what must **not** exist (`not_file_exists`, `not_contains`) against
the bare input state.

A fixture that cannot self-score yet carries `.self-score-skip` **with a
one-line reason**. An empty marker fails the suite.

## The check types

| Type | Asserts |
|---|---|
| `file_exists` / `not_file_exists` | artifact exists / must not exist |
| `dir_has_files` | directory is non-empty |
| `contains` / `not_contains` | pattern present / absent in a file |
| `section_exists` | markdown section (`## Title`) present |
| `section_order` | sections appear in the declared order |
| `id_sequence` | IDs follow the regex sequence (`allow_gaps` supported) |
| `cross_ref` | IDs cited in a file trace back to declared sources |
| `line_count_range` | file size within min/max lines |
| `table_has_columns` | markdown table declares the expected columns |
| `no_todos` | no TODO/FIXME left in the artifact |
| `frontmatter_valid` | YAML front matter parses |
| `mermaid_valid` | Mermaid block is not broken |
| `reference_match` | content matches the declared reference |

Severity is `error` (blocks) or `warning` (records).

## How to run

- **Deterministic check**: `golmet eval <fixture-dir> --workspace <workspace>`
  (`--json` for machine output), which runs `criteria.yaml` against the workspace.
- **Agent-driven regression**: the `gm-skill-eval` skill / `gm_eval` MCP tool
  invokes the target skill against `input/` and scores the output with the
  same checker, writing an `EVAL_REPORT_*.md`.
- **CI**: the Go suite (`go test ./...`) runs the checker's selftest plus the
  **corpus self-score** over the whole `evals/` tree. Fixture authoring
  mistakes fail the build; no agent is needed.

## golden-human

`evals/golden-human/` holds **human-maintained** cases collected from real
incidents. They are the protection against circularity, the failure mode
where agents grade their own homework. Agents never write there. See its
[README](https://github.com/Golmet/golmet-cli/blob/main/docs/golden-human/README.md).
