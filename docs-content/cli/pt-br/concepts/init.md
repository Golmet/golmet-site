

# O wizard do init, o que acontece na tela

O tutorial [01](/docs/pt-br/getting-started/01-organizacao) mostrou o wizard em ação. Esta página documenta o mecanismo por trás, com as garantias que o wizard dá de graça e as que você pode exigir dele. Wizard aqui é o modo interativo do comando `golmet init`, que cria um workspace, a pasta do produto governada pelo kit, perguntando os dados ao operador.

## O princípio de nunca criar sem perguntar

**O `golmet init` sem flags é sempre interativo.** Ele pergunta, mostra o resumo e só cria com ENTER no confirm. A regra nasceu de um acidente real. Um init rodado na pasta errada, o HOME junto da instalação global do kit, criou um workspace misturado com o estado do próprio kit.

Dessas lições vêm duas proteções definitivas. O init **nunca cria na raiz do HOME**. E script/CI exige flags explícitos (`--org` ou `--into <container>`) com `--yes`. Sem TTY e sem flags, o init falha fechado, com exit 2, nada escrito e a remediação citando os flags.

## As garantias em qualquer passo

O wizard inteiro roda em raw mode, o modo de terminal que entrega cada tecla direto ao programa. É o mesmo arsenal do install. As garantias valem do primeiro ao último passo.

**esc/CTRL+C cancelam tudo, em qualquer passo**, e nada é criado antes do confirm final. **← no texto vazio volta ao passo anterior**, com o valor digitado **preenchido para editar**. O `n` no confirm também volta a editar, em vez de cancelar.

Os campos de texto aceitam UTF-8 (acentos) e o backspace apaga o caractere inteiro. Em raw mode, o ESC do teclado chega ao programa. No modo cooked, é o console que o captura.

## O modo recomendado em prática

Quem prefere o caminho rápido usa os flags, que são o wizard em forma de comando. O `golmet init --org` declara a org, a organização que agrupa os produtos, cria o `.gitignore` e registra no catálogo global. O `golmet init <produto> --into <container>` entrega o produto no modelo de versionamento declarado pela org. O `--yes` pula a confirmação nos flags explícitos. A declaração completa dos caminhos está em [FORMAT §2](/docs/pt-br/format#2-layout-do-workspace) e na referência ([commands.pt-br.md](/docs/pt-br/reference/commands)).
