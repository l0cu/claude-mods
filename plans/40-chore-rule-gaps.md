# #40 · chore(harness): les regles d'issues, plans i versions, sense els forats que van trobar les revisions

**Branca** `40-chore-rule-gaps` · **Èpica** #15

Les revisions de la #36 i la #37 van trobar set casos que les regles no resolen. Es resolen així,
aprovat per l'usuari a la issue: una tasca que afegeix l'usuari va al pla, i al cos de la issue
només si canvia el que lliura la pull request; els passos del prompt d'instal·lació són
documentació; el `harness-reviewer` comprova que el comportament trobat pel camí sigui al
paràgraf del pla en el seu commit, i que el cos de la issue parli del que veu l'usuari; les
issues de harness, CI o documentació parlen per a qui treballa al repositori i només diuen una
versió quan canvia la carpeta d'un plugin; les plantilles porten una línia de versió que omple
`new-issue`; la versió segueix el tipus de la issue (`feat` el número del mig, `fix` l'últim; qualsevol altre tipus també l'últim, com ja es feia: usage 0.6.5 a 0.6.8 eren canvis de manifest i de documentació);
i els resums dels README de l'arrel no diuen res fals i esmenten cada ordre i cada lloc on es
mostra el plugin. La revisió d'abans de la pull request va trobar dos casos més, i l'usuari va
decidir resoldre'ls aquí (T6): la documentació va només al pla, tret que sigui el motiu de la issue,
perquè si no una issue de documentació no podia dir què lliura; i si main avança i canvia la versió
que toca, es corregeixen `plugin.json`, el CHANGELOG i la línia **Versió** de la issue. Cap plugin
canvia, i no hi ha versió nova.

**Progrés** 6 / 6

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · L'ordre de feina: una tasca afegida va a la issue només si canvia el que es lliura (1); els passos del prompt d'instal·lació són documentació (2); les issues de harness, CI o documentació, des de qui treballa al repositori, amb versió només si canvia un plugin (4); la versió segueix el tipus de la issue, i una correcció que necessita una ordre o un disparador nou continua sent-ho (6); els resums de l'arrel, sense res fals i amb cada ordre i cada lloc (7) | [`CLAUDE.md`](../CLAUDE.md) | `c3c6745` |
| ✅ | **T2** · Els passos de publicar: la versió segueix el tipus de la issue (6), i el resum del plugin als README de l'arrel diu cada ordre i cada lloc, i els detalls van al README del plugin (7) | [`README.md`](../README.md), [`README.ca.md`](../README.ca.md) | `c581bd0` |
| ✅ | **T3** · El paràgraf del pla: les tasques que afegeix l'usuari hi van sempre, i a la issue només si canvien el que es lliura (1) | [`plans/README.md`](README.md) | `fe41493` |
| ✅ | **T4** · Una línia "Versió: `<plugin> <x.y.z>`, o cap" a les plantilles, que `new-issue` omple seguint el tipus; i les issues de harness, CI o documentació, des de qui treballa al repositori (4, 5) | [`issue.md`](../.github/ISSUE_TEMPLATE/issue.md), [`bug.md`](../.github/ISSUE_TEMPLATE/bug.md), [`SKILL.md`](../.claude/skills/new-issue/SKILL.md) | `d58bbaf` |
| ✅ | **T5** · El `harness-reviewer` comprova: el comportament trobat pel camí al paràgraf del pla, en el commit que el fa, i el cos de la issue des del que veu l'usuari (3); la versió segons el tipus de la issue i la línia de versió (5, 6); els resums de l'arrel sense res fals i amb cada ordre i cada lloc (7); i la regla de les tasques afegides (1) | [`harness-reviewer.md`](../.claude/agents/harness-reviewer.md) | `cd12e0b` |
| ✅ | **T6** · La documentació va a la issue quan n'és el motiu (2), també al `harness-reviewer`; si main avança i canvia la versió que toca, es corregeix a tot arreu, la línia **Versió** inclosa (5); i el `harness-reviewer` accepta sense aquesta línia les issues fetes abans de fusionar la #40 | [`CLAUDE.md`](../CLAUDE.md), [`harness-reviewer.md`](../.claude/agents/harness-reviewer.md) | aquest |

✅ feta · 🔄 en curs · ⬜ per fer
