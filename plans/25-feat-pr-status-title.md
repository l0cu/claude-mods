# #25 · feat(pr-status): el badge mostra el títol de la pull request

**Branca** `25-feat-pr-status-title` · **Èpica** #14

El badge passa de `#97` a `#97 <títol>`. El títol arriba de `gh pr view` amb l'estat, i es
refresca amb ell cada dos minuts mentre la pull request és oberta o en esborrany. Una merge
request de GitLab, o una pull request que `gh` no pot llegir, no en té: es queda amb el número
sol. Al peu (terminal i Desktop) el títol es talla a 40 caràcters amb «…», perquè els modes de la
sessió no perdin el seu lloc; com que `Box` no accepta una amplada màxima, el tall es fa al codi.
A la banda de VS Code el títol fa servir la fila sencera i es talla al final
(`wrap="truncate-end"`). Com que el valor desat canvia de forma, l'àtom passa de
`pr-1` a `pr-2`, i el valor que va desar la 0.1.0 es descarta en recarregar.

**Progrés** 3 / 3

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · Les dades: `PullRequest` guanya `title: string \| null`; `gh pr view` demana `title`; `lookUp`, `follow` i `refresh` el porten (el refresc actualitza títol i estat); un enllaç de GitLab o una pull request que `gh` no llegeix, `null`; l'àtom passa a `pr-2`. Proves del títol a la detecció | `index.d.ts`, `register.tsx`, `detect.test.tsx` | `bdec706` |
| ✅ | **T2** · El dibuix: `#97 <títol>` a la banda de VS Code i al peu del terminal i de Desktop, el títol tallat amb punts suspensius (40 caràcters com a màxim al peu), i el número sol quan no hi ha títol. Proves a les tres superfícies | `register.tsx`, `badge.test.tsx` | `50b45de` |
| ✅ | **T3** · La documentació i la versió: el README del plugin, la seva secció a [`README.md`](../README.md) i [`README.ca.md`](../README.ca.md), la descripció de `plugin.json` i de `marketplace.json`, la versió 0.1.0 → 0.2.0 i la secció `## pr-status 0.2.0` del [`CHANGELOG.md`](../CHANGELOG.md) | [`pr-status/README.md`](../pr-status/README.md), [`README.md`](../README.md), [`README.ca.md`](../README.ca.md), `plugin.json`, `marketplace.json`, [`CHANGELOG.md`](../CHANGELOG.md) | `141b3e7` |

✅ feta · 🔄 en curs · ⬜ per fer
