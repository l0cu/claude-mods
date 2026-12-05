# #23 · chore(harness): les issues, les èpiques i els plans, en català

**Branca** `23-chore-issues-in-catalan` · **Èpica** #15

A partir d'ara, les issues, les èpiques i els seus plans s'escriuen en català: el títol conserva
el prefix `<type>(<scope>)` i les etiquetes no canvien. Les pull requests, els commits, el codi i
la documentació en anglès continuen en anglès, i les issues i els plans que ja existeixen es
queden com estan. Decidit amb l'usuari: una dependència s'escriu `Bloquejada per #<n>`, i el
resum d'inici de sessió continua llegint l'antic `Blocked by #<n>`. De la T6 a la T9 s'hi van
afegir amb la feina començada: la T6 a petició de l'usuari, la T7, la T8 i la T9 amb els buits que va
trobar el `harness-reviewer` i les recomanacions que l'usuari va acceptar. El títol i el cos de
la issue es van actualitzar per cobrir-les.

**Progrés** 9 / 9

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · La línia de l'idioma diu que les issues i les èpiques són en català; *Issues and epics* diu "In Catalan", que el prefix `<type>(<scope>)` del títol i les etiquetes no canvien, i que una dependència s'escriu `Bloquejada per #<n>` | [`CLAUDE.md`](../CLAUDE.md) | `ddc6766` |
| ✅ | **T2** · `new-issue` redacta en català, i desapareix la frase que deia que només els esborranys eren en anglès | [`new-issue/SKILL.md`](../.claude/skills/new-issue/SKILL.md) | `955c149` |
| ✅ | **T3** · Les tres plantilles en català: `name`, `about`, `title`, encapçalaments i comentaris; les etiquetes no canvien | [`issue.md`](../.github/ISSUE_TEMPLATE/issue.md), [`epic.md`](../.github/ISSUE_TEMPLATE/epic.md), [`bug.md`](../.github/ISSUE_TEMPLATE/bug.md) | `56253fe` |
| ✅ | **T4** · Les dependències es llegeixen de `Bloquejada per #<n>` i de `Blocked by #<n>`; la capçalera ho diu | `claude-session-start.mjs` | `7534561` |
| ✅ | **T5** · El revisor avisa d'una issue o una èpica que no és en català | [`harness-reviewer.md`](../.claude/agents/harness-reviewer.md) | `e5c24d8` |
| ✅ | **T6** · Els plans en català, com les issues: el format de [`plans/README.md`](README.md) (plantilla, `**Progrés**`, llegenda, «aquest» a la fila del commit que encara no té hash; el text explicatiu continua en anglès) i la regla a [`CLAUDE.md`](../CLAUDE.md); el resum d'inici de sessió llegeix `**Progrés**` i l'antic `**Progress**`; el revisor avisa d'un pla que no és en català; aquest pla, traduït. Els plans anteriors a #23 es queden com estan | [`README.md`](README.md), [`CLAUDE.md`](../CLAUDE.md), `claude-session-start.mjs`, [`harness-reviewer.md`](../.claude/agents/harness-reviewer.md), aquest pla | `32fa3e4` |
| ✅ | **T7** · Els buits que va trobar el revisor: el slug de la branca continua en anglès; el títol d'una èpica conserva el prefix de l'àrea com al subjecte dels commits (`pr-status:`, `Harness:`) i la resta va en català; els comentaris a les issues (també el de `post-merge` en tancar una èpica), en català; CLAUDE.md diu que les issues d'abans de #23 es queden en anglès; la comanda del revisor llegeix també el `body` | [`CLAUDE.md`](../CLAUDE.md), [`new-issue/SKILL.md`](../.claude/skills/new-issue/SKILL.md), [`post-merge/SKILL.md`](../.claude/skills/post-merge/SKILL.md), [`harness-reviewer.md`](../.claude/agents/harness-reviewer.md) | `6731f8b` |
| ✅ | **T8** · Quan l'usuari afegeix o canvia una tasca, va al pla i al cos de la issue abans de fer-la; tot comentari nou a una issue va en català, també a les d'abans de #23, que conserven el títol i el cos en anglès. El títol de la issue i la seva línia a l'índex diuen també «els plans» | [`CLAUDE.md`](../CLAUDE.md), [`README.md`](README.md), aquest pla | `5752b29` |
| ✅ | **T9** · El revisor avisa quan el pla té una tasca que el cos de la issue no recull; el que s'afegeix al cos d'una issue d'abans de #23 va en anglès, com la resta | [`CLAUDE.md`](../CLAUDE.md), [`harness-reviewer.md`](../.claude/agents/harness-reviewer.md) | `8e2745b` |

✅ feta · 🔄 en curs · ⬜ per fer
