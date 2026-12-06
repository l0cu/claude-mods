# #32 · feat(pr-status): les meves altres pull requests obertes, al costat de la de la branca

**Branca** `32-feat-pr-status-my-open-prs` · **Èpica** #31

El badge de la branca de la sessió es queda com està: el mateix àtom (`pr-2`), el refresc i els 2
segons. Les altres pull requests obertes o en esborrany de l'usuari van en un **àtom nou**,
`others`. Per això el valor que va desar la 0.2.1 continua valent, i no cal canviar el nom de
l'àtom com deia la issue (la issue es corregirà a la T3). Les llegeix
`gh pr list --author @me --state open --json number,url,state,isDraft,title,headRefName`:
en començar la sessió, quan la branca canvia, cada dos minuts i després d'una ordre `gh pr`.
Se'n treu la de la branca de la sessió. Si `gh` falla, la llista es queda com estava (sense `gh`,
buida), i fora d'un repositori git es buida.

Al peu del terminal i de Desktop, després de la de la branca, cada altra va com a icona i número
(al terminal, només el número amb el color de l'estat), cadascuna amb el seu enllaç. A la banda de
VS Code hi ha una fila per pull request, amb el títol. Aprovat amb l'usuari: l'àtom nou, i com a molt se'n
mostren 5 d'altres; si n'hi ha més, un `+N` al final, perquè el peu i la banda no creixin sense
límit. La versió passa a 0.3.0.

**Progrés** 3 / 3

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · Les dades: l'àtom `others` (`PullRequest[]`) al contracte; `ghList` amb `gh pr list --author @me`, sense la de la branca; es llegeix a `lookUp`, cada dos minuts i després d'una ordre `gh pr`; si `gh` falla, es queda; fora de git, buida. Proves: la llista en començar, sense la de la branca; una que es fusiona desapareix al refresc; `gh` que falla no la buida; un repositori de GitLab, sense llista | `index.d.ts`, `register.tsx`, `detect.test.tsx` | `3d34c0b` |
| ✅ | **T2** · El dibuix: al peu, la de la branca amb el títol i les altres amb icona i número, cadascuna amb el seu enllaç; a VS Code, una fila per pull request amb el títol; sense la de la branca, només les altres; com a molt 5 i després `+N`. Proves al peu (Desktop i terminal) i a la banda | `register.tsx`, `badge.test.tsx` | `a20b6af` |
| ✅ | **T3** · La documentació (què mostra, on, què executa), la versió 0.3.0 amb la seva secció al CHANGELOG, la descripció de `marketplace.json`, i el cos de la issue sense el canvi de nom de l'àtom | [`pr-status/README.md`](../pr-status/README.md), [`README.md`](../README.md), [`README.ca.md`](../README.ca.md), `plugin.json`, `marketplace.json`, [`CHANGELOG.md`](../CHANGELOG.md) | `577e508` |

✅ feta · 🔄 en curs · ⬜ per fer
