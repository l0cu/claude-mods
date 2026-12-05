# #29 · fix(pr-status): el badge en estat merged o closed es queda uns segons quan la branca canvia

**Branca** `29-fix-pr-status-merged-linger` · **Èpica** #14

Quan la branca canvia i el badge mostra una pull request de GitHub fusionada o tancada d'una
altra branca, el badge nou (o cap) no surt de seguida: el vell es queda 2 segons (`LINGER_MS`)
amb un `$.clock.after`, que no fa esperar l'ordre. Qualsevol altre canvi del badge abans que
passin els 2 segons (una pull request nova, una altra branca) cancel·la l'espera i es mostra de
seguida. Un badge obert o en esborrany canvia com ara. La versió passa a 0.2.1. La revisió del
`harness-reviewer` va trobar que una ordre `gh pr …` durant l'espera la cancel·lava i deixava el
badge vell a la branca nova; ara el refresc no toca un badge que espera, i una prova ho cobreix.

**Progrés** 2 / 2

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · `lookUp` deixa el badge fusionat o tancat d'una altra branca 2 segons abans de mostrar el nou, amb un temporitzador que qualsevol altre canvi del badge cancel·la. Proves: el fusionat es queda 2 segons i després marxa; el tancat igual; l'obert marxa de seguida; una pull request feta durant l'espera es mostra de seguida i l'espera no la trepitja; una ordre `gh pr …` durant l'espera no la cancel·la | `register.tsx`, `detect.test.tsx` | `134f5e9`, `1bf36bb` |
| ✅ | **T2** · La documentació ho diu, i la versió 0.2.1 amb la seva secció al CHANGELOG | [`pr-status/README.md`](../pr-status/README.md), [`README.md`](../README.md), [`README.ca.md`](../README.ca.md), `plugin.json`, [`CHANGELOG.md`](../CHANGELOG.md) | `8cca637` |

✅ feta · 🔄 en curs · ⬜ per fer
