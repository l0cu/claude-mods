# #48 · fix(pr-status): la documentació diu que les pull requests surten a l'app mòbil, i no hi surten

**Branca** `48-fix-pr-status-docs-no-mobile` · **Èpica** #14

La documentació de `pr-status` deixa de prometre l'app mòbil: el plugin es veu al terminal, a Claude
Code Desktop i a VS Code. El README del plugin avisa que, en seguir una sessió des del mòbil amb
Remote Control, les pull requests només es veuen al PC. La issue havia de tallar a una línia els
títols llargs al mòbil (`maxLines`), però en provar-ho (30 de desembre de 2026, amb una còpia temporal
del plugin i el telèfon per `adb`) l'app d'Android 1.261228.19 no va demanar mai la banda, i l'usuari
va aclarir que el que havia respost a la #42 ho havia vist a Desktop. La documentació de Claude Code
tampoc inclou el mòbil entre els llocs que dibuixen plugins, encara que els tipus de l'API en tenen la
superfície. Per això l'usuari va decidir corregir la documentació. El codi continua dibuixant les
files si una app mòbil les demana: només en canvia el comentari. La secció 0.5.0 del CHANGELOG es
queda com a registre, i la 0.5.2 la corregeix.

**Progrés** 2 / 2

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · El comentari de la banda diu que l'app mòbil avui no la demana, i que les files s'hi dibuixarien si ho fes; cap canvi de comportament, amb les 50 proves iguals | `register.tsx` | `316a168` |
| ✅ | **T2** · El mòbil surt dels llocs on es veu el plugin: els tres README, el prompt d'instal·lació en les dues llengües i les dues descripcions. El README del plugin diu què passa en seguir una sessió des del mòbil. La versió 0.5.2 amb la seva secció al CHANGELOG, que corregeix la 0.5.0 | [`pr-status/README.md`](../pr-status/README.md), [`README.md`](../README.md), [`README.ca.md`](../README.ca.md), `plugin.json`, `marketplace.json`, [`CHANGELOG.md`](../CHANGELOG.md) | `768b1d5` |

✅ feta · 🔄 en curs · ⬜ per fer
