# #37 · fix(pr-status): la pull request fusionada es queda dos segons encara que el plugin no sabés que s'havia fusionat

**Branca** `37-fix-pr-status-merged-on-switch` · **Èpica** #14

Quan la branca canvia i el badge que es mostra és d'una altra branca i encara diu obert o
esborrany, abans de substituir-lo se'n torna a preguntar l'estat pel seu enllaç (`gh`, o `glab` a
GitLab). Es pregunta al mateix temps que la pull request de la branca nova, perquè el canvi no
trigui més. Si ara està fusionat o tancat, es mostra així i es queda dos segons, com ja passava
quan el badge ho sabia. Si encara és obert, o ni `gh` ni `glab` poden respondre, se substitueix
de seguida, com ara. Vist a batusaki-website amb les PR #106 i #107: el vigilant (un script de
node) veu la fusió, i el `post-merge` canvia a `main` abans del refresc de cada dos minuts.
Reproduït amb una prova, i vist també en aquest repositori amb la PR #38. Afegit per l'usuari
després de l'aprovació: `node scripts/post-merge.mjs` sol, sense cap `git` ni `gh` a l'ordre, no
es veia com un canvi de branca fins a la següent ordre de `git` o `gh`. Ara, després de qualsevol
altra ordre, es mira la branca en segon pla (`git branch --show-current`), sense fer esperar
l'ordre, i si ha canviat es busca la seva com ara. La versió passa a 0.4.1.

**Progrés** 3 / 3

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · A `lookUp`, quan la branca canvia i el badge és d'una altra branca i obert o en esborrany (i no n'hi ha cap esperant), se'n pregunta l'estat pel seu enllaç alhora que la de la branca nova; fusionat o tancat, es mostra així i `showFor` el deixa dos segons. Proves: fusionada a GitHub i després `git switch main`, es veu fusionada dos segons i després cap; tancada, igual; encara oberta, se substitueix de seguida; `gh` que no respon, de seguida; una MR de GitLab fusionada, igual | `register.tsx`, `detect.test.tsx` | `d730faf` |
| ✅ | **T2** · Després d'una ordre que no és de `git`, `gh`, `glab` ni de canvi de carpeta, es mira la branca en segon pla, sense fer esperar l'ordre; si ha canviat, `lookUp`. Proves: `node scripts/post-merge.mjs` que canvia a `main` mostra la fusionada dos segons i després cap; una ordre que no canvia la branca només pregunta la branca, després de l'ordre | `register.tsx`, `detect.test.tsx` | `8b4e51b` |
| ✅ | **T3** · La documentació ("Leaving its branch" diu que se'n pregunta l'estat, i quan es mira la branca), la versió 0.4.1 amb la seva secció al CHANGELOG | [`pr-status/README.md`](../pr-status/README.md), `plugin.json`, [`CHANGELOG.md`](../CHANGELOG.md) | `a7d6e98` |

✅ feta · 🔄 en curs · ⬜ per fer
