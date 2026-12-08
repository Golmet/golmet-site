
# The artifact architecture of Golmet

Golmet sustains a product as a chain of documents. Each document in the
chain is born from another document and feeds the next ones. The
directories, the formats and the validations all exist to hold that chain
together. This page tells that story from above (the same journey as the
[tutorials](/docs/getting-started/00-por-que-golmet)) and closes with the
complete reference table.

## The story, the seed and the descent

**The charter is the seed.** Every workspace, the folder of one product
under Golmet, starts with a `PROJECT_CHARTER.md`. The charter declares
what the product is and where its code comes from (the Repos table of
§1). Everything in the MeuApp workspace descends from it. The charter is
the first document, and that is why `golmet validate` complains when it is
missing or unreadable. No seed, no tree.

**REQUIREMENTS inherits and expands.** The charter announces the product
in one line, "it's a scheduling product". The `## RN-NNN` sections of
`REQUIREMENTS.md` refine that announcement into rules, "booking with slot
confirmation, 15-minute window". Each RN is a numbered business rule, and
confirmed RNs are the **only** foundation of implementation.

A Feature, the unit that carries implementation, can only be born
anchored to an RN (`anchor: RN-001`). Anchoring to a PEND, an open
question nobody confirmed, is a blocking error (H1). That rule keeps the
team from implementing what nobody confirmed.

**Specs derive from the RNs.** An RN with implementation ahead earns a
folder of its own, `analysis/RN-NNN — title/`. Inside live the functional
and technical analysis, the HOW. Writing flows in one direction, from the
rule to the spec, never the other way around.

When a spec diverges from its RN, one of two things happened. Either the
spec is `stale` (and must declare by which CR, a change request), or
there was a derivation mistake. That is why the FORMAT has section §7.7.
The `specs/DATA_MODEL.md` aggregate grows with maturity, and its break by
micro-context lets whoever implements one RN skip loading the whole bank.

**The delivery delivers.** The moving part is the Feature in
`delivery/<group>/RN-NNN — title — Feature.md`. It carries tasks with
state and owner, and the dev skills coordinate execution. Moving the
feature is what raises the RN to `active`, with evidence
(`[path:line @hash]`), the file+line+commit bond with the code.

**The evidence is the seal.** Here is Golmet's difference from any
traditional doc. RN-001 doesn't say "was implemented". It **points** at
the code, and `golmet validate` confirms the pointer is real (the file
exists, the line exists, the hash is the HEAD, H7, S2). Documentation the
machine verifies is the only kind the team keeps trusting.

**The index is the memory of states.** The `golmet.index.json` keeps
every entity's state at the last good validation. When a confirmed rule
changes, the path is the CR. `CHANGE_REQUESTS.md` records the change, the
RN updates, and the spec drops to `stale` with the reason. When a
technical decision is made, it becomes an ADR, an architecture decision
record, in `DECISIONS.md`, immutable. The history of "why" is what the
team will re-read.

**And what closes the knowledge circle.** The TRACEABILITY (in
`quality/`) maps each RN to the documents it generated. The knowledge
pack (patterns, domains, rules) inherits what the project revealed. The
chain doesn't end at the delivery. It ends by becoming an organizational
asset.

## The reference table

| Document | Where it lives | Feeds | Is fed by | Produced by (`gm-*`) |
|---|---|---|---|---|
| `PROJECT_CHARTER.md` | workspace root | REQUIREMENTS, specs, everything | the founding conversation | `gm-charter` |
| `REQUIREMENTS.md` (RNs + PENDs) | root | specs, delivery (the anchors) | charter + elicitation with the owner | `gm-req` (via `gm-clarify`) |
| `CHANGE_REQUESTS.md` (CRs) | root | RNs (the update), specs (the staleness) | post-confirmation changes | `gm-req` (`gm-change-request`) |
| `DECISIONS.md` (ADRs) | root | the technical decisions of specs | the architecture discussion | `gm-decision-log` |
| `analysis/RN-NNN/` (functional + technical) | analysis/ | the Feature and the tasks | the RNs | `gm-taskspec` |
| `specs/DATA_MODEL.md` etc. | specs/ | implementation, db drift | the RNs | `gm-datamodel`, `gm-apicontracts`, `gm-arch`, `gm-uispec`, `gm-criteria` |
| `delivery/RN-NNN — Feature.md` | delivery/ | the code (the tasks) | the technical analysis | `gm-taskspec` |
| `golmet.index.json` | root | the validate comparisons | the prose (the kit writes) | the kit (`golmet validate`/`index`) |
| `quality/TRACEABILITY.md` | quality/ | the coverage audit | everything | `gm-traceability` |
| knowledge pack (`rules/`, `accumulation/`, `domains/`) | the org's pack | the next projects | retrospectives and decisions | `gm-rule-keeper`, `gm-pattern-extractor`, `gm-domain-research` |

## The rules that sustain the chain

The chain holds only while someone verifies it. The
[FORMAT v1](/docs/format), the versioned spec of the workspace, defines
the checks that do the verifying.

Four hard rules guard the spine. A PEND never anchors a Feature (H1). A
ready Feature requires an active RN (H3). An active RN requires evidence
(H4).

Two more keep the web consistent. The evidence resolves in the code (H7).
Cross-references resolve (H10). And the state in the index is the
history, so an accepted ADR doesn't change (H8). The soft (S1-S5) and the
lint (L1-L10) watch the rest, with the full discipline in
[FORMAT §9](/docs/format).
