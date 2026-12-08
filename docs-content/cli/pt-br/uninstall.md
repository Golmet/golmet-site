# Desinstalação

`golmet uninstall` remove a estrutura global do Golmet por camadas. Ele
lê primeiro o estado real da sua máquina, a partir do manifest, do
`personal.json` e da config do engine. Tudo vem selecionado por padrão,
MENOS o pack, e o repositório remoto do pack nunca é tocado. As flags são
`--only <csv> --yes` para rodar sem interação, além de `--dry-run` e
`--json`.
