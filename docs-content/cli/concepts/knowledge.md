
# The knowledge ecosystem

Tutorial [05](/docs/getting-started/05-maturity-and-knowledge) told what
remains when the project ends. This page opens the ecosystem itself.
Where the knowledge lives, who writes into it, and how an artifact finds
its place.

## The three shelves of the state pack

MinhaOrganizacao's knowledge lives in a **state pack**, a Git repository
cloned at `packs/<id>/` in the engine config (the config folder of your
agentic tool), inherited by the team via `golmet pack update`. Inside it,
three shelves with defined owners and formats.

**`domains/`** is the foundation, domain knowledge researched from
primary sources, with URL and access date, written by
`gm-domain-research` BEFORE any component consumes the domain.
**`accumulation/`** is the learning, patterns extracted by
`gm-pattern-extractor`, metrics by `gm-metrics-collector`, nuances by
`gm-nuance-collector`. **`rules/`** holds the norms with triggers,
written by `gm-rule-keeper` (see [profile.md](/docs/concepts/profile)).

The separation isn't bureaucracy. Each shelf has a different life cycle.
The foundation changes slowly, because the domain doesn't change every
week. The learning grows with every project. The norms consolidate when
the team decides.

## The router, where it goes

Mid-work, an artifact appears with no obvious destination. The discovery
"we deploy this way" could be a nuance, a pattern or a norm. Answering
that question is not the operator's job.

The router (the `gm-knowledge-route` skill, guided by the AGENTS.md
T1-T5 table) classifies the fit and **delegates to the canonical
writer**. Each shelf has ONE writer, never two. The central rule is
**route, never replicate**. Each shelf has its own index, and copying
content between them lets the knowledge rot into two different versions.

**The escape valve** covers what fits nowhere. The artifact is born in
the work zone (`.golmet/`), never loose, and is promoted when it gains a
function, with the canonical writer responsible for the promotion.

## Why a pack and not a loose folder

A state pack is a Git repository of its own. `pack publish` pushes to the
remote. `pack update` pulls for the team, auto-committing the local
accumulation and rebasing. The kit **never discards** what the team
accumulated. That is the difference between knowledge living in a file
nobody versions and knowledge living in a versioned organizational asset.
