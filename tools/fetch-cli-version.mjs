// Busca dados PUBLICADOS do golmet-cli e gera src/app/shared/cli-version.generated.ts:
// - CLI_VERSION: versão publicada no registry npm (badge do quickstart, notas e pré-lançamento)
// - CLI_COMMANDS: quantidade de comandos de topo registrados no root.AddCommand do
//   internal/cli/root.go no main do repo (stat "comandos lançados" da landing)
// - CLI_ENGINES + CLI_ENGINE_LIST: engines suportados pelo registry do
//   internal/core/install/engines_wizard.go (ordem de exibição do wizard) -
//   contagem (stat "Engines de IA suportados") e nomes dos chips da landing
// Fonte única dos dados verificados do CLI exibidos no site. Strict: o guardião
// não publica o que não verifica - se o registry, o raw do repo ou o conteúdo
// responderem maluados, o build falha.

import { writeFile } from 'node:fs/promises';

const REGISTRY = 'https://registry.npmjs.org/golmet-cli/latest';
const RAW = 'https://raw.githubusercontent.com/Golmet/golmet-cli/main/';
const OUT = new URL('../src/app/shared/cli-version.generated.ts', import.meta.url);

const res = await fetch(REGISTRY, { signal: AbortSignal.timeout(10000) });
if (!res.ok) {
  throw new Error(`registry npm respondeu HTTP ${res.status} - build estrito: site não publica versão não verificada`);
}

const pkg = await res.json();
const version = pkg?.version;
if (typeof version !== 'string' || !/^\d+\.\d+\.\d+/.test(version)) {
  throw new Error(`versão inválida no registry npm: ${JSON.stringify(version)}`);
}

const resGo = await fetch(RAW + 'internal/cli/root.go', { signal: AbortSignal.timeout(10000) });
if (!resGo.ok) {
  throw new Error(`raw do root.go respondeu HTTP ${resGo.status} - build estrito: site não publica contagem não verificada`);
}

const go = await resGo.text();
const bloco = go.match(/root\.AddCommand\(([\s\S]*?)\n\t\)/);
const comandos = bloco ? (bloco[1].match(/new\w+Cmd\(\)/g) || []).length : 0;
if (!Number.isInteger(comandos) || comandos < 1) {
  throw new Error(`não consegui contar os comandos registrados no root.go (${comandos}) - build estrito`);
}

// Engines: o registry canônico é o init() do engines_wizard.go (ordem de
// exibição do wizard). IDs viram nomes de exibição via mapa conhecido, com
// fallback de prettify para engines futuros ainda sem nome mapeado.
const resWiz = await fetch(RAW + 'internal/core/install/engines_wizard.go', { signal: AbortSignal.timeout(10000) });
if (!resWiz.ok) {
  throw new Error(`raw do engines_wizard.go respondeu HTTP ${resWiz.status} - build estrito: site não publica engines não verificados`);
}

const wiz = await resWiz.text();
const engineIds = [...wiz.matchAll(/registerEngine\(engine(\w+)\{\}/g)].map((m) => m[1]);
if (engineIds.length < 1) {
  throw new Error('nenhum engine registrado no engines_wizard.go - build estrito');
}

const ENGINE_NAMES = {
  OpenCode: 'OpenCode',
  Claude: 'Claude Code',
  Copilot: 'Copilot CLI',
  VSCode: 'VS Code Copilot',
  Cursor: 'Cursor',
  Gemini: 'Gemini CLI',
  Codex: 'Codex',
};

const engineNames = engineIds.map((id) => ENGINE_NAMES[id] || id.replace(/([a-z])([A-Z])/g, '$1 $2'));
const listaTs = engineNames.map((n) => `'${n}'`).join(', ');

const hoje = new Date().toISOString().slice(0, 10);
const content =
  '// GERADO por tools/fetch-cli-version.mjs - nao editar.\n' +
  `// Dados publicados do golmet-cli (capturados em ${hoje}): versao do registry\n` +
  '// npm, comandos de topo do root.go e engines do engines_wizard.go no main do repo.\n' +
  `export const CLI_VERSION = '${version}';\n` +
  `export const CLI_COMMANDS = '${comandos}';\n` +
  `export const CLI_ENGINES = '${engineIds.length}';\n` +
  `export const CLI_ENGINE_LIST: readonly string[] = [${listaTs}];\n`;

await writeFile(OUT, content, 'utf8');
console.log(`cli-version: v${version} capturada do registry npm`);
console.log(`cli-version: ${comandos} comandos de topo contados no root.go do main`);
console.log(`cli-version: ${engineIds.length} engines contados no engines_wizard.go do main`);
