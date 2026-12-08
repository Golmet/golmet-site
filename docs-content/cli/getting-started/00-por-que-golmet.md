
# 00 — Why Golmet exists

You are at the first stop of the getting-started journey. This page asks
and answers one question, why Golmet exists. By the end you will know the
failure it attacks and the two moves it makes against that failure. The
next pages put hands on the keyboard.

Start from a scene every dev knows. A project begins with requirements,
an architecture and an aligned scope. Then the deadline tightens. Someone
changes a requirement in a hallway conversation and nobody updates the
document. Two sprints later, the spec drawn in Figma describes a system
the code has outgrown. Three months in, the documentation is a museum of
things that are no longer true, and the team stops looking at it.

The operator, owner of **MinhaOrganizacao**, lived this in every project.
The company's scheduling product, **MeuApp**, kept requirements in a Word
file and decisions scattered across chat messages. The codebase grew
without anyone knowing exactly which business rules were implemented.
When a client asked "why does slot confirmation work like this?", the
answer lived in one person's head. People go on vacation, change
companies and forget.

## What changes with Golmet

The failure has a structural cause, and Golmet attacks the cause. While
the doc is an effort separate from the code, it always loses priority.
While it is never verified, it always rots. **Documenting never wins**
that race. Better-looking documentation tools do not fix it either. They
just change where the museum lives.

Golmet changes the race with two moves.

**Documentation becomes machine-verified.** The kit defines a contract
called FORMAT v1. Each business rule becomes a document section with a
state and an owner. Each rule carries **evidence**, which is the file,
the line and the hash of the code that implements it. The `golmet
validate` command checks all of it on every run. Stale documentation
stops being "annoying" and becomes a **finding that blocks the merge**.

**The AI does the work nobody had time for.** Golmet is not only the
validator. It ships with a workflow of skills (the `gm-*` family) that
your AI executes inside the editor. The AI elicits the requirements with
the product owner. The AI writes the technical spec from the rules. The
AI reviews the code against the spec before the merge. Writing
documentation stops being a heroic end-of-sprint effort and becomes a
byproduct of development itself.

In practice, with Golmet installed and Opencode open in the workspace,
your day looks like this.

- you describe the requirement in plain language, and the
  `gm-clarify`/`gm-req` skill turns it into a requirement section with
  score, state and owner;
- from the requirement, `gm-taskspec` generates the functional and
  technical analysis, and the delivery is born with its tasks;
- when the code ships, `gm-dev-qa` runs the suite, and `golmet validate`
  checks the congruence between docs and code. Whatever diverged shows up
  with remediation.

That is the result the operator saw on MeuApp. When the client asks why
slot confirmation works the way it does, the answer is a requirement
section with evidence pointing at the code. The answer is correct because
the machine confirms it on every validation.

## Where to start

The journey continues in the next tutorials.
[01 — create the Organization](/docs/getting-started/01-organizacao) ·
[02 — create the project](/docs/getting-started/02-projeto) ·
[03 — working with AI](/docs/getting-started/03-trabalhando-com-ia) ·
[04 — the cycle of one feature](/docs/getting-started/04-o-ciclo-de-uma-feature) ·
[05 — what remains at the end](/docs/getting-started/05-maturity-and-knowledge).
