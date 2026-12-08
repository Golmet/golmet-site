# Patterns Hub Index

This hub collects cross-company patlets from the Golmet open core and
publishes them publicly. A patlet is a short write-up of a reusable
pattern. Every pattern here was generalized and anonymized first. At
least one company validated each one in a real project.

## Accepted patterns

| ID | Title | Category | Status | Origin | Shepherd | Warranty until |
|----|-------|----------|--------|--------|----------|----------------|

> The table starts empty in the MVP. A pattern enters it with status
> `accepted`.

## How to read the table

- **`accepted`** means a shepherd from a company other than the origin
  validated the pattern, the gates came out green and the 30-day
  warranty (`warranty_ate`) is active.
- `proposed` and `validated` live in PR. They only enter this table on
  acceptance.
- `superseded` remains as history, with `superseded_by` recorded in the
  front matter.

## How to promote a pattern

A pattern is born inside your company pack, at `accumulation/patterns/`.
Promotion moves it from there to this hub, in four steps.

1. Generalize and anonymize the pattern, following the **anonymization
   checklist** in `CONTRIBUTING.md`.
2. Run the local gate. `bash evals/neutrality/scan.sh` must return
   `neutrality: OK`.
3. Create the patlet from `patterns/TEMPLATE.md` and open the PR. CI
   validates the front matter with `bash patterns/validate.sh`.
4. A shepherd from a company other than the origin reviews the patlet.
   On acceptance, the pattern enters this table with
   `warranty_ate = aceite + 30 dias`.

The full flow and the current decisions live in the **"Promovendo
patterns"** section of `CONTRIBUTING.md`.

> The single maintainer in the MVP is the core maintainer. A federation
> of TCs by domain takes over when a 2nd organization contributes.
