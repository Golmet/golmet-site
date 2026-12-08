

# Engenharia reversa, a verdade documentada do que já existe

Nem todo projeto começa do zero. O GOLMET faz a **engenharia reversa do que existe**, sejam sistemas em produção, código legado ou um pipeline de ingestão que já funciona. O resultado é verdade documentada. Assim o workflow novo nasce do que **é**, nunca da memória do modelo, nunca de palpite.

## O que a camada reversa entrega

**O REVERSE_REPORT** é a análise documentada do código-fonte congelado, com modelos, contratos de API e regras de negócio. Toda afirmação carrega a evidência (`[arquivo:linha @hash]`). O agent cita a fonte em vez de confiar em si mesmo.

**`reverse/CANDIDATES.md`** é a fila de conhecimento candidato (`CAND-NNN`). O que a IA descobre no legado entra no workflow novo como candidato, não como suposição. Esta fila é a ponte entre o que existe e o que vai ser construído (veja [artefatos.md](/docs/pt-br/concepts/artefatos)).

**A camada humana do legado** (`gm-legacy-guide`) vive em `reverse/guide/`, com OVERVIEW, IMPACT_MAP, GUIDES/<domínio> e FORMS/<domínio>. É a leitura guiada que permite a um humano validar o que a IA documentou, domínio por domínio, com formulários de confirmação.

**O golden master de UI** (`gm-ui-capture`) é a captura visual dos fluxos do legado pelo browser MCP Playwright. O sistema antigo também tem aparência, e aparência é verdade documentada também.

## O princípio, evidência, não memória

A disciplina da engenharia reversa é a mesma da prateleira de conhecimento, levada além. Toda afirmação sobre o legado carrega o arquivo, a linha e o hash de commit. Quando a IA está insegura, ela declara o que não sabe em vez de adivinhar. O humano lê, confirma ou rejeita. A verdade confirmada vira o fundamento sobre o qual o sistema novo é construído.

## Onde entra na jornada

Projetos brownfield, os que partem de um sistema que já existe, começam aqui. Analise o código-fonte congelado primeiro. Semeie a fila de candidatos. Entregue ao humano a leitura guiada. Só então planeje o workflow novo sobre a verdade documentada. Veja [02-projeto.md](/docs/pt-br/getting-started/02-projeto) (a fila de candidatos em projetos brownfield) e [05-maturity-and-knowledge.md](/docs/pt-br/getting-started/05-maturity-and-knowledge) (o que sobra quando o projeto termina).
