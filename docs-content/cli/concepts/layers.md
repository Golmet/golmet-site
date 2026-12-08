
# The content layers

Every file your AI carries came from somewhere, and the first question of
any adoption is where. Golmet answers with a scale of four layers,
weakest to strongest.

**L0 embedded** is the minimal BASE inside the binary, available offline.
**L1 FULL** is the 93 workflow components, embedded. **L2 packs** are the
organization overlays and the knowledge state packs. **L3 local** is the
operator's creations.

When two layers provide the same component, the precedence is **local >
pack > full > base**. Your fine-tuning wins, the embedded loses.

## The two profiles, and the operator's choice

When the operator ran `golmet install --engine opencode` (tutorial
[00](/docs/getting-started/00-por-que-golmet)), the wizard asked for the
**profile**. `essencial` installs L0+BASE into the workspace `.golmet/`
zone. The kit becomes versioned in the repository, the team inherits by
cloning, and it works on any agentic engine.

`completo` materializes L1 FULL into the engine. The 93 components
(agents, skills, profiles, templates) live in Opencode, and it is the
recommended mode because nothing is missing. The AI enters the workspace
with the whole workflow.

The kit detects and **preserves** local customization of a managed file.
The content manifest, the kit's inventory of installed files, knows every
file's provenance and SHA-256. Overwriting what the operator modified
requires an explicit `--force`.

## The `.golmet/` zone changes role

The same kit folder carries different semantics by context, and that is
by design. In the **product workspace**, `.golmet/` is the repo-versioned
kit (DR-008). In the **engine config**, it's kit state (the content
manifest and the personal.json). In an **org-repo Organization**, it's
the gitignored work zone (checkpoints in `meetings/`, history in
`migrations/`), with the versioned exception `.golmet/skills/` when the
org essential runs at the root (see
[organization.md](/docs/concepts/organization)).

In MeuApp's practice, the product carries no zone of its own, and the
zone is MinhaOrganizacao's. If the org ever moved to `produtos-repo`,
each product would gain its own (`init --into` delivers the declared
model, the detail in
[docs/reference/commands.md](/docs/reference/commands)).
