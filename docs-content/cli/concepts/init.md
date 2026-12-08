
# The init wizard, what happens on screen

Tutorial [01](/docs/getting-started/01-organizacao) showed the wizard in
action. This page documents the mechanism, the guarantees the wizard gives
you and the ones you can demand from it.

## The principle, never creates without asking

**Bare `golmet init` is always interactive**. It asks, shows the summary,
and only creates on ENTER at the confirm. The rule exists because of a
real accident.

An init run in the wrong folder (the HOME, next to the kit's global
installation) created a workspace mixed with the kit's own state. Hence
two protections. **The init never creates at the HOME root**, and
scripts/CI require explicit flags (`--org` or `--into <container>`) with
`--yes`. Without a TTY and without flags, the init fails closed (exit 2,
nothing written, the remediation cites the flags).

## The guarantees at any step

The whole wizard runs in raw mode, the same arsenal as install. In raw
mode the keyboard ESC reaches the program; in cooked mode the console
intercepts it. The guarantees below hold at every step.

**esc/CTRL+C cancel everything, at any step**, and nothing is created
before the final confirm. **← on empty text goes back to the previous
step**, with the typed value **pre-echoed for editing**. Answering `n` at
the confirm also goes back to editing (it does not cancel). Text fields
accept UTF-8 (accents), and backspace erases the whole character.

## The recommended mode in practice

For the fast path, the flags reproduce the wizard as commands.
`golmet init --org` declares the org, creates the `.gitignore` and
registers it in the global catalog. `golmet init <produto> --into
<container>` delivers the product in the org's declared versioning model.
With explicit flags in hand, `--yes` skips the confirmation. The full
declaration of the paths is in [FORMAT §2](/docs/format) and in the
reference ([commands.md](/docs/reference/commands)).
