# #41 · fix(pr-status): a Claude Code Desktop, la pull request es veu a la banda de sobre del quadre de text

**Branca** `41-fix-pr-status-desktop-band` · **Èpica** #14

A Desktop, les pull requests passen del peu a la banda de sobre del quadre de text, amb les
mateixes files que ja té VS Code: la de la branca primer, i a sota les altres, cadascuna amb
icona, número, títol i enllaç. El peu de Desktop deixa passar els modes de la sessió tal com són,
i el codi del peu queda només per al terminal, que no canvia. La banda d'`usage` hi continua
sortint: cada plugin hi té la seva fila. Decidit amb l'usuari: el mòbil va a part, a la #42. La
prova a l'app real es fa abans de la pull request, amb una còpia temporal del plugin que només es
carrega en aquesta sessió de Desktop (no s'instal·la res) i que ensenya la pull request #39, ja
fusionada, perquè aquesta branca encara no en té cap; després s'esborra. L'usuari ho ha vist bé a
l'app Desktop el 30 de desembre de 2026. La versió passa a 0.4.2.

**Progrés** 3 / 3

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · A `AbovePrompt`, Desktop dibuixa les mateixes files que VS Code; a `SessionMode`, tot el que no sigui el terminal passa (`next(e)`), i se'n treu la icona, que només feia servir Desktop. Proves: a Desktop, la banda amb una pull request, amb diverses, sense la de la branca, amb més de cinc, sense títol, amb una enquesta i a GitLab; el peu de Desktop només amb els modes; el terminal i VS Code, igual que ara; les proves de detecció miren el badge a la banda | `register.tsx`, `badge.test.tsx`, `detect.test.tsx` | `98c923f` |
| ✅ | **T2** · La documentació diu que Desktop fa servir la banda; les descripcions del plugin i del marketplace, també; la versió 0.4.2 amb la seva secció al CHANGELOG | [`pr-status/README.md`](../pr-status/README.md), [`README.md`](../README.md), [`README.ca.md`](../README.ca.md), `plugin.json`, `marketplace.json`, [`CHANGELOG.md`](../CHANGELOG.md) | `f45de12` |
| ✅ | **T3** · La prova a l'app Desktop real amb la còpia temporal: l'usuari mira que es vegin la icona, el número i el títol, que l'enllaç obri la pull request, que el peu no la repeteixi i que la banda d'`usage` continuï sortint. Si no es veu, es continua diagnosticant abans de cap pull request | | `f3083b6` |

✅ feta · 🔄 en curs · ⬜ per fer
