# #45 · fix(pr-status): a Claude Code Desktop, el número de la pull request queda més avall que el títol

**Branca** `45-fix-pr-status-desktop-align` · **Èpica** #14

A la banda, el número i el títol eren dos `Text` dins d'un `Link`, i només el del títol es
retallava (`truncate-end`). Desktop pinta un `Text` retallable com a `inline-block` amb
`overflow: hidden`, que es recolza a la línia per la vora de baix i no per la base de les lletres:
el títol pujava 4 px respecte del número. VS Code el pinta com un `span` normal, i per això allà es
veia bé. Ara cada fila és un sol `Text` retallable amb el `Link` a dins, i el número i el títol són
el mateix text. Es va triar mesurant tres estructures en una pàgina amb els estils de Desktop: un
sol `Text` dins del `Link` alineava el número amb el títol, però no amb la icona. Trobat pel camí: a
Desktop, un títol que no hi cabia saltava a una segona línia i sortia de la fila; ara es talla al
final. A VS Code també saltava, a sota de la icona, i sortia del panell, perquè les seves files
salten de línia si no se'ls diu que no: l'usuari va decidir, amb la T1 i la T2 ja fetes, arreglar-ho
aquí mateix (T3), i la prova a les apps va passar a ser la T4. A Desktop, l'usuari ha ensenyat amb
una captura les files alineades i el títol llarg tallat, i ha dit que a VS Code també es veuen bé (30
de desembre de 2026). Al mòbil no s'ha pogut provar: l'app no hi mostrava cap plugin, tampoc els
instal·lats, ni un cop reiniciada, i no se'n sap la causa. Tampoc s'ha confirmat que l'enllaç obri
la pull request a cap de les tres apps. El terminal no canvia. La versió passa a 0.5.1.

**Progrés** 4 / 4

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · Cada fila de la banda, un sol `Text` retallable amb el `Link` a dins. Proves: a Desktop, VS Code i mòbil, una fila té un sol `Text`, que es talla al final, i l'enllaç porta a la pull request; les altres, amb el text de la fila sencer | `register.tsx`, `badge.test.tsx`, `detect.test.tsx` | `f778002` |
| ✅ | **T2** · La versió 0.5.1 amb la seva secció al CHANGELOG; els README, repassats | `plugin.json`, [`CHANGELOG.md`](../CHANGELOG.md) | `ba0c114` |
| ✅ | **T3** · A VS Code, un títol que no hi cap es talla al final de la fila, al costat de la icona (`flexWrap="nowrap"`); la prova de la banda ho comprova, i el CHANGELOG ho diu | `register.tsx`, `badge.test.tsx`, [`CHANGELOG.md`](../CHANGELOG.md) | `0ddfd66` |
| ✅ | **T4** · La prova a les apps reals amb una còpia temporal: l'usuari mira a Desktop l'alineació, un títol llarg i l'enllaç; a VS Code, també un títol llarg; a VS Code i al mòbil, que la fila es vegi bé i que l'enllaç obri la pull request. Després s'esborra la còpia. Queden sense comprovar el mòbil i l'enllaç: l'usuari ha decidit obrir la pull request així | | aquest |

✅ feta · 🔄 en curs · ⬜ per fer
