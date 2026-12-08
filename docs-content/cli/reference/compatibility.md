
# INSTALL_COMPATIBILITY - MCP × Engine matrix (v0.1)

> This page holds the REAL compatibility matrix of `golmet install`. Every
> cell was verified against the implementation (`internal/core/install/`)
> and is LOCKED by a test (`internal/core/install/*_test.go`, cited in the
> cell). A cell with no test exercising it is marked **not verified**, never
> presumed.

Two words of vocabulary before the matrices. An engine is the coding agent
CLI that hosts the kit, such as opencode or claude-code. An MCP is a tool
server those agents consume, either as a local stdio process or as a remote
service.

**Legend:** ✅ supported (locked by test) · ⚠️ partial (what is missing is cited) ·
❌ not supported (reason + test that locks the degradation) · ◻ not verified.

**Engine support scale:**
- **First class** — `gm-*` skills installed in the engine + stdio and remote MCPs.
- **MCP-only** — MCPs via config, no skill system (skills stay in the workspace's
  `.golmet/` zone).
- **Remote degrades** — stdio only; remotes fall to ❌ with a manual instruction.

## Capabilities per engine

| Engine | Skills gm-* | MCP stdio | MCP remote | env written to config | Wire |
|---|---|---|---|---|---|
| opencode | ✅ | ✅ | ✅ | ❌ (CLI v0.1 — engine reads the inherited environment) | CLI `opencode mcp add --global` + post-verify `mcp list` |
| claude-code | ✅ | ✅ | ✅ | ✅ literal in the patch | CLI `claude mcp add -s user` → fallback patch `~/.claude.json` |
| copilot-cli | ❌ | ✅ | ✅ | ✅ literal (patch) / `--env` (CLI) | CLI `copilot mcp add` + post-verify `mcp get` → fallback patch `$COPILOT_HOME/mcp-config.json` |
| vscode-copilot | ❌ | ✅ | ❌ | ✅ literal in the patch | patch `.vscode/mcp.json` (workspace) — `servers.{type:stdio,...}` |
| cursor | ❌ | ✅ | ✅ | ✅ literal in the patch | patch `~/.cursor/mcp.json` — `mcpServers` (remote via `url`) |
| gemini-cli | ❌ | ✅ | ❌ | ✅ literal in the patch | patch `~/.gemini/settings.json` — `mcpServers` |
| codex | ❌ | ✅ | ❌ | ❌ (TOML v0.1 — engine reads the inherited environment) | append `~/.codex/config.toml` — `[mcp_servers.<name>]` |

**Count:** MCP stdio 7/7 engines ✅ · MCP remote 4/7 ✅ (opencode,
claude-code, copilot-cli, cursor) · skills 2/7 ✅ (opencode, claude-code) ·
env in config 5/7 ✅ literal (❌ opencode and codex: inherited environment).

## The `completo` profile × Engine matrix (`install --full` / `update --full`)

The install profiles decide how much of the kit lands on the machine. The
**essencial** profile accepts ALL engines. The **completo** profile (89
components, internal alias `full`) requires an engine with native skills,
which means **only opencode and claude-code**. The criterion is derived,
never a hardcoded list (`adapter.SkillsDir(home) != ""`). On the other
engines, the entry points fail closed and cite the compatible ones in the
error. Two tests lock this behavior. `TestEngineMatrixProfilesAllSeven`
covers completo native plus the fail-closed error, and
`TestWizardProfileConfirmFiltersEngines` covers the wizard filtering the
list when completo is confirmed.

| Engine | essencial | completo |
|---|---|---|
| opencode | ✅ (skills in the `.golmet/` zone) | ✅ native — `~/.config/opencode/{agents,skills}/` · manifest `.golmet/manifest.json` |
| claude-code | ✅ (skills in the `.golmet/` zone) | ✅ native — `~/.claude/{agents,skills}/` · manifest `.golmet/manifest.json` |
| copilot-cli | ✅ | ❌ fail-closed error (`install`/`update --full`/`gm_update`) |
| vscode-copilot | ✅ | ❌ fail-closed error |
| cursor | ✅ | ❌ fail-closed error |
| gemini-cli | ✅ | ❌ fail-closed error |
| codex | ✅ | ❌ fail-closed error |

Notes:
- **The workspace zone = internal pipeline behavior**, not a UX exposure.
  The materialization infrastructure into `<ws>/.golmet/` (with the separate
  content manifest `manifest-content.json`, which does not collide with the
  essencial manifest of `update.Install`, 3-way and provenance preserved)
  stays in the package and covered at lib level
  (`TestFullWorkspaceZoneCoexistsWithBaseManifest`,
  `TestFullFallbackDryRunWritesNothing`), but no entry point chooses it
  anymore.
- Standard error message: `o perfil completo exige engine com skills
  nativas — compatíveis: opencode, claude-code; para <engine>, use o perfil
  essencial`.
- The wizards (VT and numbered) filter the engine list when completo is
  confirmed. Weak engines never appear in the flow.
- The dry-run of the zone materialization writes nothing
  (`TestFullFallbackDryRunWritesNothing`).
- The CLI PROFILE names are `essencial` | `completo` (contract semantics,
  see the NOTE in FORMAT §2.1); `base`/`full` are aliases accepted by the
  flags. The L0–L3 LAYER names (DR-021) do not change.

## MCP × Engine matrix

Behavior is **uniform per MCP type** inside each engine. A stdio MCP is a
local process the agent launches and talks to. A remote MCP is a hosted
service the agent reaches over the network. The 8 stdio rows (golmet,
codegraph, azure-devops, aws, sqlite, figma, playwright, postgres) follow
the engine's "stdio" cell. The 4 remotes (github, supabase, cloudflare,
hostinger) follow the "remote" cell. The full matrix follows, cell by cell.

| MCP | opencode | claude-code | copilot-cli | vscode | cursor | gemini | codex |
|---|---|---|---|---|---|---|---|
| golmet | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| codegraph | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| azure-devops | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| github (remote) | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| supabase (remote) | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| cloudflare (remote) | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| aws | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| sqlite | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| figma | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| playwright | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| postgres | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| hostinger (remote) | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |

Notes per row:
- **golmet** — command resolved to the current exe at install time.
- **codegraph** — binary from block 3; missing → verified download
  (SHA-256 + attestation) during the install.
- **azure-devops** — the only one with a required parameter (`ORG`):
  `--mcp azure-devops=MinhaOrg`; PAT via the `ADO_PAT_B64` env (missing → pending).
- **aws** — the `AWS_PROFILE` env is required (missing → pending).
- **sqlite** — the user's LOCAL binary (`%LOCALAPPDATA%\Programs\mcp-sqlite\`);
  missing → pending, with a fix citing github.com/rusq/mcp-sqlite (the kit does
  not install it in v0.1).

## Cell-by-cell verification

- **stdio (all cells ✅)** — behavior locked PER ENGINE:
  - opencode: `TestOpenCodePlaceholdersResolvedAndPostVerify` (stdio wire +
    post-verify `mcp list`), `TestOpenCodePostVerifyCatchSilentFailure`
    (false positive forbidden), `TestOpenCodeListUnavailableDegradesDeclared`.
  - claude-code: `TestClaudePatchIdempotentAndDiverge` (idempotent patch +
    divergence without --force), `TestRunEnvLiteralWrittenNotLogged` (env
    written literally, never logged).
  - copilot-cli: `TestCopilotPatchIdempotentCOPILOTHomeAndRemote`,
    `TestCopilotCLIFirstWithEnvAndPostVerify` (CLI `--env` + `mcp get`),
    `TestCopilotDefaultHome`, `TestCopilotDetectViaLookPathAndNoSkills`.
  - vscode: `TestVSCodeWorkspaceConfigAndCursorRemoteGemini` (servers.{stdio}).
  - cursor: same (mcpServers stdio).
  - gemini: same (mcpServers stdio).
  - codex: `TestCodexTOMLAppendSectionGuard` (section guard + wire with
    command/args separated); `TestClaudePatchIdempotentAndDiverge` does not
    apply; wire regression in the same test.
- **remote (✅/❌ cells)**:
  - opencode ✅: `TestOpenCodeRemoteURLWire` (`--url` + post-verify).
  - claude-code ✅: `TestClaudeRemoteFallbackPatch` ({type:http,url}).
  - copilot-cli ✅: `TestCopilotPatchIdempotentCOPILOTHomeAndRemote`
    ({type:http,url} in the patch) + CLI `--transport http` (syntax verified
    on a real machine via `copilot mcp add --help`; the CLI cell is **not
    verified** against a real engine in v0.1).
  - vscode ❌: `TestNewRemotesEngineMatrix` (unsupported + instruction).
  - cursor ✅: `TestNewRemotesEngineMatrix` + `TestVSCode...` (url).
  - gemini ❌ / codex ❌: `TestNewRemotesEngineMatrix` (unsupported +
    instruction).
- **env written to config**: `TestRunEnvLiteralWrittenNotLogged` (claude),
  `TestCopilotEnvLiteralInPatch` (copilot patch),
  `TestEnvLiteralOnJSONEngines` (vscode/cursor/gemini), `TestAWSEnvMissingPending`
  (missing → pending, clean config). opencode/codex ❌ by wire (CLI/TOML).
- **skills**: `TestRunSkillsAndMCPPatch` (16 writes in claude),
  `TestOpenCodeSkillsWithoutCLI` (16 in opencode without CLI),
  `TestRunSkillsPreserveModifiedWithoutForce` (DR-008 preserve/force),
  `TestInstallCmdFlagsEndToEnd` (the note about codex without skills).
- **pendings (broken config never)**: `TestRunEnvMissingPendingNotRegistered`,
  `TestAWSEnvMissingPending`, `TestAzureDevopsWithoutParamPending`,
  `TestSQLiteBinaryPresentAndMissing`.

## Not verified (honest)

- **opencode remote against a real engine.** The `--url` wire is locked by
  a unit test on the CLI args. Execution against a real opencode was not
  done in v0.1. On the operator's machine, the real `opencode mcp add`
  exited 0 WITHOUT writing, and `TestOpenCodePostVerifyCatchSilentFailure`
  locks exactly this class of false positive via post-verify.
- **copilot-cli CLI-first against a real engine.** The `copilot mcp add
  --help` syntax was verified on a real machine (2026-11). A real
  registration run was not done, and post-verify via `mcp get` locks the
  false positive.
- **vscode/gemini/codex remote.** No verified form exists in the sources.
  They stay ❌ until a dedicated survey.
- **env wire in the codex TOML.** v0.1 does not write env, because the
  engine reads the inherited environment at child-process boot. If an
  engine requires env in the config, revisit.

## Golden rule

One rule governs every install run. `golmet install` **never deletes or
disables** anything that already exists, because coexistence is the normal
state in the migration window. It also **never writes broken config**. A
missing env var or parameter becomes a pending item with `fix:`, never a
registration.
