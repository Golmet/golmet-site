
# Organization, workspaces and versioning

When the operator created MinhaOrganizacao in tutorial
[01](/docs/getting-started/01-organizacao), Golmet asked "what do you
want to initialize?". That first choice defines the structure of
everything. **The Organization is the root that groups the workspaces.**
It keeps the principles (`CONSTITUTION.md`), the navigation (`INDEX.md`)
and the product manifest (`products:`). The Organization doesn't run the
requirements pipeline. The pipeline lives in the workspaces.

## The two versioning models

One field shapes every product, `versioning:` in the org's golmet.yaml.
MinhaOrganizacao chose `org-repo`. In this model the whole organization
is one Git repository, and MeuApp lives inside it as a versioned folder.

The `.gitignore` belongs to the org root (created by `init --org`). The
kit zone (`.golmet/`) also belongs to the root, shared by every product.
The product is therefore born lean, without its own zone or `.gitignore`,
because the org's versioning already covers it.

The FORMAT classic is the other model, `produtos-repo` (DR-008). Each
product is its own repository, with its own versioned `.golmet/` (the kit
of THAT repo, inherited by the product team when cloning) and its own
`.gitignore`. Containers created before the field existed are treated as
`produtos-repo` (the retroactive default).

In practice, `init --into` reads the declared model and delivers the
product the right way, reporting which one it applied, "organization
versioning model: org-repo". The `.golmet/` zone changes role by context
(workspace versioned · engine config state · container work zone), the
detail in [layers.md](/docs/concepts/layers).

## The catalog and the truth

The organizations the kit creates (or adopts) enter the **global
catalog** (`~/.golmet/organizations.json`). The wizard uses the catalog
to list orgs when someone creates a product. The invariant is that **the
org's golmet.yaml is the source of truth** (structure and `products:`),
and the catalog is convenience.

When `golmet validate` runs on a container, it checks the declaration. A
declared product without a directory is a failure. A product directory
outside products is a warning. The org and the disk must tell the same
story.

## The scoping rule

The structure answers a practical question. **Where do I write this
artifact?** There is one rule. Write it in the subject's workspace.

A product subject (an RN, a spec) is written in the product workspace. A
transversal org subject (a meeting checkpoint, a migration history) is
written in the org's work zone `.golmet/`, gitignored, because it's kit
work, not company content. And what fits nowhere is born in the work zone
and promoted by decision, never loose at the root.
