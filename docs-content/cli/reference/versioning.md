
# Versioning (Conventional Commits → semver)

The version of the kit is decided by **the merge, not by a person**. Every
merge to `main` runs the version workflow. It reads the commit subjects
since the last `v*` tag, classifies them by Conventional Commits (the
commit convention where a type prefix such as `feat` or `fix` drives the
bump), and computes the next semver. **The tag is the single source of
truth.** The published npm version always equals the tag.

On every bump, the version workflow also **commits the version into the
repo** (`chore(release): vX.Y.Z`, stamped into all 6 `package.json` files)
and pushes it to `main` before tagging. The tag is cut **on that bump
commit**, so `git show vX.Y.Z:package.json` always equals `vX.Y.Z`, and a
checkout of the tag is publishable as-is. Direct push by the workflow uses
a deploy key, because the builtin `GITHUB_TOKEN` cannot receive ruleset
bypass. The publish-time stamp in the release workflow remains as a
verification guard. Tags cut before this mechanism (`v1.7.2` and earlier)
carry the old `1.0.0` placeholder in their tree.

## The commit format

```
<type>(<optional scope>)!: <subject>

optional body
BREAKING CHANGE: <optional footer>
```

The valid types are `feat` `fix` `docs` `style` `refactor` `perf` `test`
`build` `ci` `chore` `revert`. Every PR commit (except merge commits) and
the PR title are validated by CI. A commit outside the pattern does not enter
`main`. It would be invisible to the version calculation.

## The bump rule

| Commits since the last `v*` tag | Bump | Example |
|---|---|---|
| `feat:` | **minor** | `feat(lint): L15 binary manifest check` |
| `fix:` | **patch** | `fix(launcher): resolve fallback exit code` |
| any type with `!`, or `BREAKING CHANGE:` footer | **major** | `feat!!: rename init flags` |
| only `docs:` `chore:` `refactor:` `test:` `ci:` `style:` `build:` | **none** | no tag, no release |

Precedence follows semver, with major above minor above patch. One
`feat!` among ten `fix` commits bumps the major.

## The pipeline

1. **PR** (`.github/workflows/ci.yml`) runs three gates in parallel. The
   test matrix covers gofmt, vet, test, build and the kit lint across
   3 OS. `conventional-commits` validates the subjects plus the PR title.
   `release-readiness` checks version sync across the 6 `package.json`
   files, the `npm pack --dry-run` shape ×6, a cross-compile smoke of the
   5 release targets, and the launcher contract + dispatch + fallback.
2. **Merge to `main`** (`.github/workflows/version.yml`) classifies the
   commits since the last tag, and no releasable commit ends here silently.
   With a bump, the annotated `vX.Y.Z` tag is created on HEAD, pushed, and
   the release workflow is dispatched explicitly. A tag push made with the
   `GITHUB_TOKEN` does not trigger workflows, and `workflow_dispatch` is
   the documented exception.
3. **Tag** (`.github/workflows/release.yml`) cross-compiles the 5
   platforms with the version stamped by the tag, generates SHA-256
   checksums and the GitHub Release (idempotent, with create falling back
   to upload `--clobber` on re-run), writes release notes as a Conventional
   Commits digest, then publishes to npm. A token pre-flight
   (`npm whoami`) fails fast. The 5 platform packages publish first, the
   main package publishes last, and already-published packages are
   skipped. **Any failed publish turns the job red**. The GitHub Release
   and its assets stay up, and a re-run completes only what is missing.

## Tag history note (v1.0.0)

The first tag predates this pipeline. `v1.0.0` was pushed by hand as a
**lightweight** tag on `5ffacab`, half-way up the `release/v1.0.0` branch.
The commits that landed after it on that branch fell outside the tag and
shipped as `v1.1.0`, including the `feat(ci)` that introduced this very
version workflow. That is why the `v1.1.0` tag sits on the merge commit of
the `release/v1.0.0` PR. The merge carried the `feat(ci)`, and `feat`
bumps the minor. The tag stays as-is. It is already published and
referenced by npm releases, and re-cutting it would force-push a public
tag. Every tag from `v1.1.0` on is annotated and created by the workflow.

## Manual release

Tags pushed manually release through the same path. Push
`git tag v1.2.3 && git push origin v1.2.3` and the pipeline takes over.
The release workflow also accepts a manual dispatch (Actions → release →
tag), useful to resume an interrupted publish. The npm steps are
idempotent.
