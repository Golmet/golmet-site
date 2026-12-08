
# Self-governing, the lint carries the state

In tutorial [04](/docs/getting-started/04-o-ciclo-de-uma-feature),
`golmet validate` checked the whole RN-001 cycle (an RN is Golmet's ID
for a business rule) and came out green. This page explains the
philosophy behind those checks, and why Golmet works where traditional
processes rot.

## The principle

**The AI does not carry the whole state; the lint carries it, and the AI
fixes what the lint points at.** It sounds inverted, but it is what
makes the system operate. The lint (`golmet lint`) is a deterministic
sweep, same tree, same output, no judgment. It points at exactly what is
broken, and the remediation cites the skill responsible for the fix. No
agent needs to re-derive the project's state, and nobody needs to
remember to check anything.

## The two levels, and what they watch

The **hard** level is `golmet validate`. The FORMAT's H1-H10 rules are
the blockers. A Feature is never born from a PEND, an unconfirmed open
question (H1). A ready Feature requires an active RN (H3). An active RN
requires evidence (H4).

The evidence resolves in the code (H7). Cross-references resolve (H10).
The index state is immutable history (H8). That is what blocks the
merge.

The **soft** level is the rest. The doctor's S1-S5 warnings cover stale
evidence and missing capabilities with declared degradation. The lint
L1-L10 covers the docs' dead refs (L1), orphans without provenance (L3),
stale manifest entries (L4), names off the standard (L5), cited ghost
`gm-*` components (L6), the canonical structure (L7), aggregate sizes
(L7-size), the definitive↔template conformance (L8), the registries
schema (L9) and the state packs' internal state (L10). None of it blocks
on its own, but everything shows up, always.

## Where it runs

The lint runs in the kit repo's CI (a doc with a dead ref = broken
build). It runs via MCP (`gm_lint`, read-only for the agents). It also
gates the maintenance skills (`gm-setup` validates post-install,
`gm-workflow-improver` requires a green lint post-fix, the `gm-pack-*`
validate post publish/update). The `golmet validate` is the everyday
gate, and `--json` is the contract for CI and agents.

The practical consequence is that MeuApp's documentation stays correct
not because someone has discipline, but because **deviating from it is
the hard path**.
