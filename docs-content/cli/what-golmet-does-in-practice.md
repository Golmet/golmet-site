# What Golmet does, in practice

Golmet organizes everything in two levels, the **Organization** and the
project. The analyst opens the company folder and runs `golmet init`. The
**Organization** is born, the `golmet.yaml` that declares the products,
the constitution and the index. Inside it he creates the project of one
product, which is born with the right documents already in place. The
`PROJECT_CHARTER.md` states what the product is, and the `REQUIREMENTS.md`
holds the business rules, one per section, each with a state and an owner.

Not every project starts from zero. When the system already exists in
production, with history, the journey starts with **reverse
engineering**. GOLMET freezes the source and turns it into documented
truth, meaning models, contracts and business rules. Every claim carries
its file, its line and its hash. The kit then seeds a queue of candidates
and hands you a guided reading of the legacy, so you plan the new
workflow on documented truth instead of the model's memory. See [reverse
engineering](/docs/concepts/reverse).

Then the daily cycle begins. The client asks for the feature "booking
with slot confirmation", and the requirement enters REQUIREMENTS as a
`## RN-001 — ...` section. Each rule carries **evidence**, which means
the file, the line and the hash of the code that implements it. From
there the technical spec descends into `specs/`, the task into
`delivery/`, and the code ships.

Before anything merges, someone runs `golmet validate`, and the kit runs
three checks. Does rule RN-001 point at code that exists? Does the hash
match the HEAD? Is the spec stale? Whatever diverged shows up and does
not merge.

When the project ends, what remains is not a forgotten Word file. It is
a **knowledge package** holding what the work produced. It keeps the
norms of how that organization works, the patterns its projects revealed
and the researched domain foundation. The next project starts with all
of it already loaded.

**AI runs through the whole cycle.** Golmet is not a lonely validator. It
ships with a workflow of `gm-*` skills your AI executes. The AI elicits
the requirements with you, writes the spec, writes the code with green
tests against the approved spec, and reviews the code against that same
spec. Documentation stops being the thing nobody has time for.
