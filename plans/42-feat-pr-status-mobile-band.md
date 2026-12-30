# #42 · feat(pr-status): la pull request també es veu a l'app del mòbil

**Branca** `42-feat-pr-status-mobile-band` · **Èpica** #14

A l'app del mòbil, les pull requests surten a la banda amb les mateixes files que a Desktop i a VS
Code: la de la branca primer, i a sota les altres, cadascuna amb icona, número, títol i enllaç. El
terminal continua fent servir el peu. Abans del pla s'ha provat en un telèfon real, amb una còpia
temporal del plugin que només dibuixava al mòbil i mostrava les pull requests #39, #38 i #35:
l'usuari hi va veure les tres files, a sobre del quadre de text, l'enllaç s'obre i el títol llarg es
talla bé (30 de desembre de 2026). De passada, el comentari de la llista de les altres pull
requests, que només parlava de GitHub, diu també GitLab: ho va trobar el revisor de la #41. La
versió passa a 0.5.0.

**Progrés** 3 / 3

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · A `AbovePrompt`, el mòbil dibuixa les mateixes files que Desktop i VS Code; el terminal passa. Proves: les de la banda, també al mòbil (una pull request, diverses, sense la de la branca, més de cinc, sense títol, títol llarg, enquesta i GitLab); la resta, igual que ara. El comentari de `others`, també amb GitLab | `register.tsx`, `badge.test.tsx`, `index.d.ts` | `d94a0ea` |
| ✅ | **T2** · La documentació diu en quin lloc de l'app del mòbil surt, el que hi ha vist l'usuari; el prompt d'instal·lació i les descripcions, també; la versió 0.5.0 amb la seva secció al CHANGELOG | [`pr-status/README.md`](../pr-status/README.md), [`README.md`](../README.md), [`README.ca.md`](../README.ca.md), `plugin.json`, `marketplace.json`, [`CHANGELOG.md`](../CHANGELOG.md) | `9e592a6` |
| ✅ | **T3** · El que falta mirar al telèfon: que tocar una fila obri la pull request i que un títol llarg no desbordi. Després s'esborra la còpia temporal | | aquest |

✅ feta · 🔄 en curs · ⬜ per fer
