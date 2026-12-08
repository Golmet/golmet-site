
# 01 — Create the Organization

You are on the second stop of the journey. Tutorial 00 showed why Golmet
exists. This page puts the first piece on the board, the **Organization**,
the root that groups a company's workspaces. By the end you will have the
folder created, three files on disk and your org registered in the kit's
global catalog.

The Organization matters because it is what makes Golmet more than a
loose validator. The company's products are born inside it. The shared
knowledge lives in it. The norms of how the team works accumulate in it.
The full concept is in
[docs/concepts/organization.md](/docs/concepts/organization). This page
is the step by step, on screen.

## The wizard, screen by screen

You create the company folder and run the init command.

```bash
mkdir MinhaOrganizacao && cd MinhaOrganizacao
golmet init
```

Bare `golmet init` is always interactive. The kit never creates anything
without asking, so the wizard opens.

```
◆ What do you want to initialize? (↑/↓ move · enter confirms · esc cancels)

>   Organization the root that groups the workspaces
    Product workspace inside an existing Organization new project inside the root
    Free-root product workspace independent new project

An Organization is the company root that groups the workspaces. Create one if
you are structuring the company — the products are born inside it.
```

Each option carries a short description beside it, and **the line below
changes as the cursor moves**. That is the active item's description,
shown at the moment you need it. Notice the vocabulary too. The wizard
says "Organization", not "container".

Move to **Organization** and hit enter. The wizard asks for the name, and
an empty answer uses the current folder. Then comes the Summary.

```
Summary:

  type:      Organization (container: true)
  root:      C:\company\MinhaOrganizacao
  files:     golmet.yaml · CONSTITUTION.md · INDEX.md

◆ Confirm and create? (ENTER confirms · n goes back to editing · esc cancels)
```

ENTER creates. Pressing `n` goes back to the previous step, with what you
typed already pre-filled. Pressing `esc` cancels everything without
creating anything, at any step.

## What each created file keeps

The kit created three files, and each one has a role in the journey.

- **`golmet.yaml`** is the Organization's manifest. The kit reads from it
  that this is an org (`container: true`) and which products exist
  (`products: []`, for now). It also declares the versioning model
  (`versioning: org-repo`), where the org is the repository and the
  products are folders of it.
- **`CONSTITUTION.md`** holds the organization's principles, what is
  non-negotiable in the way of working. It is born as a stub for you to
  edit, and it becomes a living document.
- **`INDEX.md`** is the org's navigation, the index of products and
  documents.

And there is one more the kit created without announcing it, the
**`.gitignore`**. In an `org-repo` org, the kit's work zone (`.golmet/`,
where checkpoints and history live) is never versioned.

## The versioning step is yours

The Organization was made to be your **versioning repository**. Products
are born as folders inside it and version in its repo, the `org-repo`
model. The kit creates the structure and the `.gitignore`. Git itself is
your operation.

```bash
git init
git add -A
git commit -m "organization created — products to follow"
```

The `.gitignore` created with the org protects the work zone `.golmet/`
from versioning, so checkpoints and history never go up. From here, the
org is a repo like any other. The difference is that every product folder
you version inside it carries the whole workflow within.

## The catalog

What the wizard did not show is that the Organization was just registered
in the kit's **global catalog**, at `~/.golmet/organizations.json`. Next
time someone creates a product and picks "inside an existing
Organization", the catalog's organizations show up in the list with their
path beside them. No typing paths. The org's golmet.yaml is the source of
truth. The catalog is just wizard convenience.

## What comes next

An empty Organization does nothing on its own. The next step is born
inside it, [02 — create the project](/docs/getting-started/02-projeto).
