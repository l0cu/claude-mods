# #33 · feat(pr-status): les merge requests de GitLab amb glab, com les de GitHub

**Branca** `33-feat-pr-status-gitlab-glab` · **Èpica** #31

pr-status llegeix GitLab amb `glab` igual que llegeix GitHub amb `gh`. Es pregunta primer a `gh`,
i només quan `gh` no pot respondre (un repositori que no és de GitHub, `gh` absent) es pregunta a
`glab`. Si cap dels dos respon, tot es queda com ara. Decidit amb l'usuari: una issue a part de la
#32, i llegir-ho tot com a GitHub: la merge request de la branca amb el títol i l'estat refrescat,
i les meves altres merge requests obertes a la llista `others`.

Comprovat el 2026-12-06 amb `glab` 1.135.0 al portàtil, en projectes de gitlab.com:

- `glab mr list --author @me -F json` funciona, i respon `[]` si no n'hi ha cap. Per defecte
  només llista les obertes. Cada MR porta `iid`, `state` (`opened` i `merged` vistos; `closed`
  segons l'API de GitLab), `draft`, `title`, `web_url` i `source_branch`.
- `glab mr view <branca|número|enllaç> -F json` torna el mateix objecte, també d'una MR
  fusionada. Per això es pregunta amb el nom de la branca: amb `glab mr view` sense arguments,
  una branca sense MR respon `no open merge request available`, i no s'ha comprovat si troba una
  MR fusionada.
- En un repositori de GitHub, `glab` falla amb `none of the git remotes … point to a known GitLab
  host`; fora de git, amb `not a git repository`.

L'estat `locked` (una MR mentre GitLab la fusiona) es mostra com a oberta. La versió passa a
0.4.0. Trobat a la T1: com que ara una MR pot passar a fusionada o tancada, també es queda dos
segons quan es deixa la seva branca, com una pull request de GitHub. Trobat a la revisió: una
branca que es diu només amb xifres, `glab mr view 123` la llegeix com el número d'una MR; per
això la MR que respon `glab` per a una branca només es pren si la seva `source_branch` és aquesta
branca.

**Progrés** 3 / 3

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · La MR de la branca: `glabView` (`glab mr view <branca o enllaç> -F json`), amb l'estat (`opened` → obert o esborrany, `merged`, `closed`, `locked` → obert) i el títol; s'hi pregunta quan `gh` no pot respondre, a `lookUp`, en refrescar i per a l'enllaç que escriu una ordre; una MR oberta també es refresca cada dos minuts, i `glab mr` torna a llegir com `gh pr`. Proves: la MR de la branca en començar, amb el títol; una que es fusiona canvia al refresc; `glab mr merge` la llegeix de seguida; `git push` amb l'enllaç de la MR la llegeix amb glab; sense `glab`, com ara | `register.tsx`, `detect.test.tsx` | `4ba0022` |
| ✅ | **T2** · La llista: `glabList` (`glab mr list --author @me -F json`) quan `gh` no pot llistar, amb la branca de cada MR (`source_branch`), sense la de la branca de la sessió. Proves: la llista en un projecte de GitLab, sense la de la branca; una que es fusiona desapareix al refresc; sense `glab`, es queda; al peu i a la banda, les MR amb `!número` i la seva icona | `register.tsx`, `detect.test.tsx`, `badge.test.tsx` | `983d78d` |
| ✅ | **T3** · La documentació (què llegeix de GitLab, que cal `glab` amb la sessió iniciada o un `GITLAB_TOKEN`, què executa), el pas del prompt d'instal·lació que comprova `gh` també comprova `glab`, la versió 0.4.0 amb la seva secció al CHANGELOG, i la descripció de `marketplace.json` | [`pr-status/README.md`](../pr-status/README.md), [`README.md`](../README.md), [`README.ca.md`](../README.ca.md), `plugin.json`, `marketplace.json`, [`CHANGELOG.md`](../CHANGELOG.md) | `2a04b6d` |

✅ feta · 🔄 en curs · ⬜ per fer
