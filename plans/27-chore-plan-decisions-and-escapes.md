# #27 · chore(harness): el paràgraf de decisions als plans i els escapaments `\u` al codi

**Branca** `27-chore-plan-decisions-and-escapes` · **Èpica** #15

La plantilla dels plans guanya el paràgraf que #23 i #25 ja feien servir entre **Branca** i
**Progrés**: què canvia, què es va decidir amb l'usuari i quines tasques s'hi van afegir després
i per què. `CLAUDE.md` guanya una secció curta, *Code*, amb la regla que un caràcter no ASCII
invisible al codi s'escriu com a escapament `\u`. Com que el `harness-reviewer` revisa contra
`CLAUDE.md`, la regla també s'aplicarà a les revisions. Decidit amb l'usuari: la regla cobreix
només els caràcters invisibles, tal com diu la issue, i va a `CLAUDE.md`. Després de la revisió,
amb l'acord de l'usuari, la T2 diu què cobreix la regla (codi font, proves i JSON, no el Markdown
de prosa) i perd la frase «Check with a grep for non-ASCII», que no era al pla i no deia quin
grep; la issue es va actualitzar.

**Progrés** 2 / 2

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · La plantilla té, entre **Branca** i **Progrés**, un paràgraf de mostra (`<què canvia; què es va decidir amb l'usuari; les tasques afegides després i per què>`), i una línia de la llista diu què hi va i que s'actualitza quan una tasca s'afegeix o canvia. El pla, a l'índex | [`README.md`](README.md) | `e657d58` |
| ✅ | **T2** · Una secció `## Code` després de *Issues and epics*: un caràcter no ASCII invisible al codi font, a les proves i al JSON (amplada zero, selectors de variació, espais especials) s'escriu com a escapament `\u`, perquè es pugui llegir i perquè l'eina Edit l'ha convertit en caràcter cru alguna vegada; el Markdown de prosa no hi entra | [`CLAUDE.md`](../CLAUDE.md) | `10f14ac`, `75ab275` |

✅ feta · 🔄 en curs · ⬜ per fer
