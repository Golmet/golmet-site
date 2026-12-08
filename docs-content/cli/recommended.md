# The recommended mode, Organization + FULL + Opencode

Golmet works in many combinations of organization, profile and engine.
Flexibility alone doesn't tell you which one to pick for a first
install. One combination is tested end to end, and the tutorials follow
it. This page recommends it as your starting point. It is
**Organization + FULL profile + Opencode**. The journey of the
tutorials ([00](/docs/getting-started/00-por-que-golmet) through
[05](/docs/getting-started/05-maturity-and-knowledge)) follows exactly
this mode, the one where nothing is missing.

## What each choice gives you

**Organization** gives the product a structure to be born inside. Your
products register in `products:`. Shared knowledge such as norms,
patterns and domains lives at the org level, and every new project
inherits it from day one. The kit zone belongs to the root. In the
`org-repo` model, the product doesn't even carry its own zone. Skip the
Organization and each workspace becomes an island. The validator still
works, but nothing accumulates across projects.

**FULL profile** materializes the 93 workflow components into your
engine. The essential profile gives you the basic cycle, with the 16
BASE skills versioned in the workspace zone. FULL goes further. The AI
enters with the primary agents by domain, the execution/QA subagents,
the knowledge routing and the maintenance skills. You get the whole
workflow, not a cut. In practice it is the difference between "the AI
helps me validate" and "the AI conducts the process".

**Opencode** is the engine where the kit's capabilities run without
reduction. The MCP (Model Context Protocol) client, subagent spawn,
parallelism and worktrees all work there. Engines with native skills,
such as opencode and claude-code, accept the FULL profile. The others
receive the essential in the workspace zone. They work, with the
declared cut.

## What you lose without each piece

Without the Organization you get no catalog, no inherited norms and no
knowledge accumulating across projects. Without FULL, the workflow runs
on the BASE subset. The cycle exists, and the primary agents and the
delegation don't. Without an engine with native skills, FULL doesn't
apply. The install is fail-closed and filters the list. The essential
in the workspace zone is the path, with the BASE workflow.

## How to set it up (the sequence)

```bash
npm install -g golmet-cli
golmet install --engine opencode --profile completo --yes   # FULL into the engine
golmet init        # the Organization (the wizard)
golmet init        # the project, inside the org
```

From here, the tutorials' journey assumes exactly this state.
