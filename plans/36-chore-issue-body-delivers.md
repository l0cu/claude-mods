# #36 · chore(harness): el cos de la issue diu el que lliura la pull request

**Branca** `36-chore-issue-body-delivers` · **Èpica** #15

El cos de la issue diu el que lliura la pull request, tal com ho veu qui fa servir el plugin, i
també la versió nova. El comportament que es troba pel camí va al paràgraf del pla en el commit
que el fa, i al cos de la issue abans de la pull request. La documentació, el CHANGELOG i els
passos del prompt d'instal·lació només van al pla. Aprovat amb l'usuari a partir del que va trobar
el `harness-reviewer` a la #33. També es canvia la comprovació del revisor, que ara demana que
tota tasca del pla surti a la issue, i la descripció del paràgraf a `plans/README.md`, que ha de
dir que hi va el comportament trobat pel camí.

**Progrés** 2 / 2

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · La regla al pas 4 d'*Order of work*, i el paràgraf del pla també recull el comportament trobat pel camí | [`CLAUDE.md`](../CLAUDE.md), [`README.md`](README.md) | `409731f` |
| ✅ | **T2** · La comprovació del revisor: un comportament o una versió que la pull request lliura i que el cos de la issue no diu; la documentació, el CHANGELOG i els passos del prompt d'instal·lació no hi compten | [`harness-reviewer.md`](../.claude/agents/harness-reviewer.md) | `1a6ff9d` |

✅ feta · 🔄 en curs · ⬜ per fer
