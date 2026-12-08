
# 03 — Working with the AI

You are on the fourth stop of the journey. Tutorials 01 and 02 created
the Organization and the MeuApp workspace. Everything the kit did so far
could have been done by hand, and it was, which is exactly why nobody did
it. The difference starts on this page. The MeuApp workspace is ready for
an AI to work inside it and conduct the workflow. You open **Opencode**
in the workspace and run the first real cycle. By the end you will have
your first requirement written by the AI and a clear picture of who
decides what.

## Opening Opencode in the workspace

```bash
cd MinhaOrganizacao\MeuApp
opencode
```

What the AI sees when opening is not the bare workspace. The `golmet
install --engine opencode` command (tutorial 00) materialized the
**complete workflow** into the engine config. When the engine opens in
the workspace, it loads two kinds of things.

- the **AGENTS.md**, the workflow page the AI reads first. It carries the
  primaries by domain (who conducts requirements, who conducts docs, who
  conducts dev), the `gm-*` skills by trigger ("WHEN eliciting
  requirements, read this"), the organization's rules and the knowledge
  router;
- the **delegation architecture**. The AI knows that `gm-req` conducts
  business discovery, that `gm-dev` coordinates implementation with
  executors and QA, and that nothing edits REQUIREMENTS.md without going
  through the requirement cycle.

That is why the recommended mode is **FULL + Opencode**. In FULL, the 93
workflow components (agents, skills, profiles, templates) are in the
engine. With the essential profile, the 16 BASE skills live versioned in
the workspace's `.golmet/` zone. Either way the workflow works, because
any engine gets the base subset.

## The first requirement, with the AI

Put a concrete request on the table. The client asked, *"the booking
needs slot confirmation, the client reserves, has 15 minutes to confirm,
or the slot is released"*. João, the dev, opens Opencode and talks,

> "The slot-confirmation requirement needs to enter MeuApp, reservation
> with a 15-minute confirmation window."

The `gm-clarify` skill steps in, and it does not swallow the request. It
**questions** it. What's the no-show policy? What happens to the payment
if the slot is released? The 15 minutes count from which mark? Each
ambiguity becomes a scored question. What the client confirms becomes a
requirement, and what stays open becomes a PEND, a pending clarification
item with a dated follow-up.

When the score closes, `gm-req` writes the section into
`REQUIREMENTS.md`.

```markdown
## RN-001 — Booking with slot confirmation

state: confirmed

The client confirms the reservation within 15 minutes ...
```

The section is born `confirmed`, because it came from the product owner.
When code implements the rule, the state rises to `active` **with
evidence**, which is the file, the line and the commit hash.

## The real cycle

From here the journey continues on its own. The next tutorial,
[04 — the cycle of one feature](/docs/getting-started/04-o-ciclo-de-uma-feature),
walks a whole feature (requirement → spec → task → code → validation →
delivery), with each document showing up at the moment it is created. The
full map of who is born from whom is in
[docs/concepts/artefatos.md](/docs/concepts/artefatos).

What matters here is that **the AI doesn't invent the process, it
executes it**. The skills have a contract (FORMAT §10). They know what
they may write, what needs operator confirmation, and when to degrade.
The project's state remains declared in documents humans read. The AI is
the engine, not the owner.
