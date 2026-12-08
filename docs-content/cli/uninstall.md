# Uninstall

`golmet uninstall` removes the global Golmet structure layer by layer. It
reads the real state of your machine first, from the manifest, the
`personal.json` and the engine config. Everything comes selected by
default EXCEPT packs, and the pack's remote repository is never touched.
The flags are `--only <csv> --yes` for a non-interactive run, plus
`--dry-run` and `--json`.
