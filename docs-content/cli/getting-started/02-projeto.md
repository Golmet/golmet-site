
# 02 — Create the project inside the Organization

You are on the third stop of the journey. Tutorial 01 left you with an
empty Organization. Here you create the **MeuApp** workspace, the
scheduling product, inside it. A product workspace is the unit where the
workflow happens. Requirements live in it, specs descend into it,
delivery moves in it. By the end you will have the workspace on disk and
will know the role of every document born in it. The full concept is in
[docs/concepts/organization.md](/docs/concepts/organization).

## The wizard again, now inside the org

```bash
cd MinhaOrganizacao
golmet init
```

The wizard opens again, but with a difference. The current directory is
an Organization, so the second option comes alive.

```
◆ What do you want to initialize? (↑/↓ move · enter confirms · esc cancels)

    Organization the root that groups the workspaces
>   Product workspace inside an existing Organization new project inside the root
    Free-root product workspace independent new project
```

The cursor is now on option 2 (the last used), and the wizard knows the
root is an Organization. The operator confirms with enter.

```
◆ Choose the Organization (↑/↓ move · enter confirms · esc cancels)

  1. MinhaOrganizacao — C:\company\MinhaOrganizacao
  2. Outra — manual path — the Organization is not in the catalog
```

This list comes from the **global catalog**. The org created in tutorial
01 is already there. The operator presses enter on MinhaOrganizacao. The
wizard asks for the product name, **MeuApp**. Summary, ENTER, created.

```
product MeuApp initialized at C:\company\MinhaOrganizacao\MeuApp — 9 created, 0 skipped
container updated: products: [MeuApp]
organization versioning model: org-repo
product WITHOUT its own .golmet/ — the kit zone is the organization's (org-repo)
```

Three lines of that output are worth reading. The `products: [MeuApp]`
line is the org recognizing its child. The "versioning model: org-repo"
line says the ORG is the repository, so MeuApp is a folder versioned
inside it, with no `.gitignore` of its own. And the product was born
**without its own kit zone**. The `.golmet/` zone belongs to the
organization, shared. The full concept is in
[docs/concepts/layers.md](/docs/concepts/layers).

## What was born in MeuApp, and each document's role

Five documents and three folders landed in MeuApp. Each one is a
character in the story coming ahead (the full artifact map is in
[docs/concepts/artefatos.md](/docs/concepts/artefatos)).

- **`golmet.yaml`** is the workspace manifest. The kit reads from here
  that this is a workspace (not an org) and that the format is 1.
- **`PROJECT_CHARTER.md`** is the charter, **what the product IS**. Name,
  owner, purpose, the code repositories. It is the seed of everything
  that comes after. The charter is the first document of the DAG, and all
  the others descend from it one way or another.
- **`REQUIREMENTS.md`** holds the **business rules**. It is born empty,
  and it is the one that grows the most. Each requirement becomes a `##
  RN-001 — title` section with state (`draft` → `confirmed` → `active`)
  and evidence. The client validates requirements here.
- **`CHANGE_REQUESTS.md`** and **`DECISIONS.md`** record scope changes
  and technical decisions. They exist as their own documents because they
  are the records the team will re-read when someone asks "why?".
- **`reverse/CANDIDATES.md`** is the candidate knowledge queue. In
  brownfield projects, what was discovered from legacy code enters here.
- **`specs/`** and **`delivery/`** are the created folders where the
  technical analysis descends and where features move, respectively.
- **`golmet.index.json`** is the state index baseline. The validator
  compares the state declared in the documents against this kit-managed
  cache.

## What comes next

The workspace is ready, and it is empty on purpose. Life starts when the
AI walks in ([03 — working with AI](/docs/getting-started/03-trabalhando-com-ia)).
