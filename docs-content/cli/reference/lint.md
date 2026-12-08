
# The lint layers (L1-L13)

`golmet lint` is the deterministic structural sweep across the kit, the
engine config and the packs. It is read-only, it never guesses, and it
carries the whole state in memory, because the agent cannot. The division
of labor is the point. **The lint loads everything, and the agent fixes
what it points to.**

That split enables a simple repair cycle. The lint detects a problem and
explains it with a file, a line and a PT-BR remediation. The agent applies
the correction. The lint then confirms the fix.

The same sweep runs in three places. In **CI** the kit lints itself before
any release. In the **CLI** you run `golmet lint`. In **MCP** (`gm_lint`)
the agent sweeps and fixes inside the session. The maintenance skills also
call it. [gm-agent-health-monitor](https://github.com/Golmet/golmet-cli)
(structural health check), `gm-setup` (post-install validation),
`gm-workflow-improver` (post-fix gate) and `gm-pack-orchestrator` (pack
structure after publish/update) all lean on it.

The severity convention has two levels. **Error** means the contract or
the render breaks. **Warning** means quality or UX drift that does not
block the flow.

## The layers

| Check | Severity | One-liner |
|---|---|---|
| L1 | error | dead references: path cited in backticks/link that exists in no known root |
| L3 | warning | orphans: config files with no provenance (manifest / personal / pack / allowlist / cited) |
| L4 | error | stale content-manifest entries (the file no longer exists on disk) |
| L5 | warning | structural names outside kebab-case ASCII |
| L6 | error/warning | ghost `gm-*` components cited that are not in the registry (error in sources; warning in historical docs) |
| L7 | error | folder structure outside the declared canonical tree (+ `L7-size` warnings for oversized single aggregates) |
| L8 | warning | definitives that lost the minimal structural skeleton declared by their kit templates |
| L9 | error | stack-templates registry schema (the materialized one and the org's in-pack registries) |
| L10 | error/warning | state-pack internals: rules without a trigger header, pattern types outside the EN taxonomy, `domains/` without INDEX/KNOWLEDGE, working copy without `pack.yaml` |
| L11 | warning | broken or malformed Mermaid diagrams |
| L12 | error (BOM = warning) | encoding and broken text: non-UTF-8 bytes, U+FFFD, double-encoded accents, UTF-16/BOM |
| L13 | warning | language anchors: a PT-BR doc linking an EN destination when the PT counterpart exists on disk |
| L14 | error | front matter YAML parseable: an opening `---` whose block fails YAML parsing (the unquoted `X: Y` value pattern) |

## L1 — dead references (error)

Every path cited in `` `backticks` `` or markdown links of the swept
`*.md` files must resolve in a known root. The swept set covers the kit
sources and docs, plus the `AGENTS.md` and `profile/` of the config. A
known root is the file's own directory, the kit root, or the config root.
Pack `*.md` files are NOT swept in v0.1. Pack business docs cite PRODUCT
paths by design (a product repo's `deploy.yml`, for example), so sweeping
them would flag structural false positives. Pack-internal references
belong to L5/L7. Known false positives are handled with declared roots, so
`profile/x` resolves the kit-canonical `coredata/rules/x`, and
module-store refs and `skills/<id>` resolve against the registry.

**Example finding** `` L1 AGENTS.md:6 — referência morta: `rules/client-profile.template.md` não existe ``

The fix is to point the citation at the right path. The template is
emitted by `golmet template client-profile`, not stored in the config.

Tests: `TestL1DeadRefsAndFalsePositives`, `TestL1RuntimeViewConfig`,
`TestL1ContainerResolvesEngineConfigRoot`.

## L3 — orphans (warning)

Some config files end up claimed by no mechanism. The manifest does not
list them, they are not personal-by-design, they sit outside any state
pack, they are absent from the declared orphan allowlist, and nothing
cites them. The fix is a decision, not a mechanical edit. Move the file to
its canonical place, designate it personal-by-design, delete it, or extend
the **declared orphan allowlist** if it is a legitimate orphan.

Tests: `TestL3OrphansWithAllowlistAndCited`.

## L4 — stale manifest entries (error)

A provenance entry in `.golmet/manifest.json` points to a file that no
longer exists on disk. The kit removed or moved the file, and the
inventory kept the row. This is the classic signal after a refactor or an
uninstall wave.

**Example finding** `L4 rules/packs/<pack-id>.md — entrada stale`

Two fixes work. Re-materialize with `golmet pack update`, or drop the
stale entry.

Tests: `TestL4ManifestStale`.

## L5 — names outside the pattern (warning)

Structural names must stay in kebab-case ASCII, the
lowercase-words-joined-by-hyphens pattern. The check covers the config's
first level, pack folders and skill directories. Filenames with extensions
are exempt, and business content is not descended into.

Tests: `TestL5NamesPTAndNonKebab`.

## L6 — ghost components (error in sources / warning in docs)

A `gm-*` mention that is not in the registry is a ghost. The severity
follows the location. It is an **error** in `coredata/sources` (the live
contract) and a **warning** in docs (historical prose). The first real run
caught ten misspelled component names across the kit sources, such as
`gm-task-spec` → `gm-taskspec`, plus broken registry `invokes`.

Tests: `TestL6GhostsByContext`.

## L7 — canonical structure (error) + L7-size (warning)

The sweep checks declared canonical trees, the folder layouts each context
is allowed to have. Three trees are declared. The config root holds
`agents/`, `skills/`, `profile/`, `packs/`, `plugins/`, `.golmet/` and the
root settings. The state pack holds `pack.yaml` plus
`skills/ agents/ rules/ domains/ accumulation/`, with `accumulation/`
restricted to `patterns metrics nuances`. The kit repo holds `coredata/`,
including `templates/`. Unknown directories become findings, and the fix
is to move them or declare an exception.

`L7-size` adds a warning layer for size. It fires when a workspace
aggregate (DATA_MODEL, DECISIONS, ERROR_CATALOG, GLOSSARY) grows past the
declared split thresholds. The lint detects without grammar knowledge, and
the split plan belongs to `gm-doc`.

Tests: `TestL7CanonicalStructure`, `TestL7TemplateDepositFlag`,
`TestL7SpecAggregatesUnitaryAndBroken`, `TestL7SizeWarningsEarlyCandidates`,
`TestL7L1Container`.

## L8 — definitives vs. templates (warning)

The config's definitives are `AGENTS.md` and the profiles. They must keep
the **minimal structural skeleton** their kit templates declare, meaning
the marker blocks and the canonical sections. Extra content is legitimate
evolution and never a finding. Only **structural loss** flags. Two edge
cases behave well. A missing definitive (a fresh machine before setup) is
a silent skip. A template deposited into the config triggers an L7
warning, because templates live in the kit (M12).

Tests: `TestL8StructuralConformance`, `TestL7TemplateDepositFlag`.

## L9 — stack-templates registry schema (error)

Two stack-templates registries are consumed by readers, and both must
parse as YAML with the minimal schema. One is the kit-materialized
`profile/stack-templates.yaml`. The other is the org's in-pack
`packs/*/rules/stack-templates.yaml`, pack-first (M15). The schema asks
for `boilerplate_org` present, every template with `detect`, and
`description` present whenever `boilerplate` is set.

Tests: `TestL9StackTemplatesSchema`, `TestL9PackRegistrySchema`.

## L10 — state-pack internals (error/warning)

This layer looks inside `packs/<id>/` state packs. Four findings cover it.
`rules/*.md` without an explicit trigger header fails, where the
`gm-rule-keeper` format is an H1 plus `> Gatilho: AO ...` and one norm per
file. Pattern folders outside the EN taxonomy
(`process|architecture|code|ui|test|data`) fail. A `domains/` without
INDEX, or a `domains/<domain>/` without KNOWLEDGE, fails. A working copy
carrying `.git` without `pack.yaml` is an **error**, because the pack's
source of truth is gone. The lint points, and the canonical writer
corrects. A canonical writer is the single `gm-*` component allowed to
change that artifact, here `gm-rule-keeper`, `gm-pattern-extractor` or
`gm-domain-research`.

Tests: `TestL10PackState` and siblings.

## L11 — Mermaid diagrams (warning)

The Mermaid check is a deterministic heuristic that needs no Node. It
validates six things. The first significant line declares a valid diagram
type (from the declared list). Delimiters stay balanced **per block**,
since the ER attribute-block pattern opens `{` on one line and closes on
another, and judging per line would break valid syntax. Quoted labels come
in pairs. Arrows carry both ends. `subgraph` pairs with `end`. The fence
closes. Broken Mermaid fails the render silently, and the viewer shows raw
code. The lint makes it loud.

Tests: `TestL11Mermaid`.

## L12 — encoding and broken text (error; BOM = warning)

Encoding damage is invisible in structure and only breaks at render. The
check hunts four shapes. Non-UTF-8 bytes, such as Latin-1/Windows-1252
saved raw. The replacement character U+FFFD, which means the content is
already corrupted in the file. Double-encoded accents, the classic
`Ã©/Ã£/Ã§` pairs produced when UTF-8 is read as Latin-1 and re-saved.
Byte-order marks, where a UTF-16 BOM is an **error** and a UTF-8 BOM is a
**warning** (IMP-096, no BOM). Evals are excluded, because fixtures may
carry intentional content.

Tests: `TestL12Encoding`.

## L13 — language anchors (warning)

A link in a `*.pt-br.md` doc pointing to an EN destination **when the PT
counterpart exists on disk** is a language anchor finding. The real catch
is a PT README navigating into EN docs. The link resolved fine in L1, but
it taught the reader the wrong language. Only PT docs are validated. An EN
base linking its PT counterpart is legitimate, with the badge and
cross-links. The remediation swaps the link to the PT counterpart and
warns you to check the `#section` anchor in the new language.

Tests: `TestL13Anchors`.

## L14 — front matter YAML parseable (error)

A `*.md` file whose front matter block fails YAML parsing is an error.
The block opens with `---` on the first line and closes at the next `---`,
and parsing uses `gopkg.in/yaml.v3`. The real-world find is a value
containing a colon-plus-space (`X: Y`) written unquoted. The parser reads
it as a nested mapping ("Nested mappings are not allowed in compact
mappings"), and every YAML consumer of the doc fails with it. Quote the
whole value with double quotes. Files without a front-matter opener skip
silently, and a lone `---` stays a legitimate horizontal rule.

Tests: `TestL14FrontMatter`.

## The anti-false-positive policy

A finding that flags valid content trains people to ignore the lint.
Every heuristic follows one rule. **A false positive is worse than a false
negative.** The proof ran on L11's first day. Three real false positives
(the per-line delimiters vs. the ER attribute-block pattern, the erDiagram
cardinality tokens, the sequenceDiagram `alt...end` blocks) were caught on
the first sweep and turned into heuristic fixes **plus regression tests**.
Declared allowlists and per-check heuristics live in the FORMAT §9.1 and
in code.

## The normative contract

The checks enforce [FORMAT §9.1](/pt-br/docs/format). The lint is the
executor, and the FORMAT is the contract. For the CLI side see
[commands](/docs/pt-br/reference/commands) (`golmet lint`). For the MCP
side see [tools](/docs/pt-br/reference/tools) (`gm_lint`).
