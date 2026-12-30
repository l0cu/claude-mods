# claude-mods

[English](README.md) · **Català**

Un marketplace de plugins per a Claude Code amb **tres plugins**. Cadascun
s'instal·la per separat: pots instal·lar-ne els que vulguis.

| Plugin | Què mostra | Instal·lació |
| --- | --- | --- |
| **[usage](#usage)** | Una banda a sobre del quadre de text amb el consum del teu pla: les finestres de 5 hores i setmanal, i la de Fable | `/plugin install usage@claude-mods` |
| **[e2e-progress](#e2e-progress)** | Una banda groga a sobre del quadre de text amb el progrés d'una execució de Playwright | `/plugin install e2e-progress@claude-mods` |
| **[pr-status](#pr-status)** | El pull request o merge request de la branca, amb la icona del seu estat i un enllaç, i després els teus altres oberts | `/plugin install pr-status@claude-mods` |

- [Inici ràpid](#inici-ràpid): afegir el marketplace, instal·lar, actualitzar
- [usage](#usage): què mostra, què llegeix i què envia, instal·lar-lo des de
  GitHub o actualitzar-lo demanant-ho a Claude
- [e2e-progress](#e2e-progress): què mostra, com funciona, instal·lar-lo des
  de GitHub demanant-ho a Claude
- [pr-status](#pr-status): què mostra, on, com troba el pull request,
  instal·lar-lo des de GitHub demanant-ho a Claude
- [Publicar una versió nova (mantenidors)](#publicar-una-versió-nova-mantenidors)

## Inici ràpid

### Instal·lació

A Claude Code, afegeix el marketplace una vegada i després instal·la els
plugins que vulguis:

```
/plugin marketplace add l0cu/claude-mods
/plugin install usage@claude-mods
/plugin install e2e-progress@claude-mods
/plugin install pr-status@claude-mods
```

Després, `/reload-plugins` o obre una sessió nova (e2e-progress posa les seves
variables en obrir-se una sessió).

Cada plugin té també un prompt que pots enganxar en una sessió perquè Claude
l'instal·li des de GitHub i el comprovi: mira'ls a
[usage](#installar-usage-des-de-github-demanant-ho-a-claude), a
[e2e-progress](#installar-e2e-progress-des-de-github-demanant-ho-a-claude) i a
[pr-status](#installar-pr-status-des-de-github-demanant-ho-a-claude).

### Actualització

Una sola ordre actualitza tots els plugins:

```
/plugin marketplace update claude-mods
```

Després, `/reload-plugins` a cada sessió oberta. Si actives l'actualització
automàtica del marketplace a `/plugin`, el primer pas es fa sol.

El terminal, VS Code i Claude Code Desktop comparteixen una sola instal·lació
(a `~/.claude`), així que n'hi ha prou d'instal·lar o actualitzar una vegada des
de qualsevol d'ells.

---

## usage

`usage@claude-mods` · carpeta [`usage/`](usage/) · [CHANGELOG](CHANGELOG.md)

Una banda a sobre del quadre de text amb el consum del teu pla:

- **5h** (taronja): la finestra de 5 hores, amb el temps que falta perquè es
  renovi.
- **7d** (blau): la finestra setmanal, amb els dies i les hores que falten
  perquè es renovi.
- **Fable** (lila): la finestra setmanal pròpia de Fable, que només surt
  mentre el compte en té una.

Es dibuixa com un SVG a VS Code i a l'app d'escriptori de Claude Code (seguint
el mode clar o fosc de l'app), i com a text amb barres fines al terminal.

Les xifres de 5h i 7d surten de la mateixa sessió. La barra de Fable consulta
l'endpoint d'ús del compte amb la credencial de la sessió, com a molt un cop
cada cinc minuts; aquest endpoint no és una API documentada per a plugins i pot
canviar.

### Què llegeix i què envia

- **Xarxa:** una sola petició, `GET https://api.anthropic.com/api/oauth/usage`,
  en obrir la sessió i després com a molt un cop cada cinc minuts. No envia cap
  cos; la credencial de la sessió l'afegeix Claude Code
  (`$.session.authorize`), i el plugin no la veu ni la desa. No envia res enlloc
  més, i `plugin.json` declara `api.anthropic.com` com a únic host
  (`network.hosts`).
- **Dades que guarda:** només les últimes lectures (les finestres d'ús, la fila
  setmanal de Fable i l'hora actual), a l'estat de Claude Code per al plugin
  (`usage.limits`, `usage.model`, `usage.now`). El plugin no escriu cap fitxer
  propi, i no surt res de l'ordinador a part d'aquesta petició.
- **Codi:** un sol fitxer TypeScript llegible, `usage/hooks/register.tsx`.
  `claude plugin validate ./usage` llista tots els hooks i les crides que fa.

### Instal·lar usage des de GitHub demanant-ho a Claude

Enganxa això en una sessió de qualsevol màquina. Claude instal·la `usage` des
de GitHub, o l'actualitza si és més antic. Si està instal·lat des d'un altre
lloc (una carpeta local, un altre marketplace o repositori), Claude el
desinstal·la i el torna a instal·lar des de GitHub; abans de treure un
marketplace t'ho pregunta.

<details>
<summary>Prompt: instal·lar <code>usage</code> des de GitHub</summary>

```text
Assegura't que el plugin `usage` està instal·lat des del marketplace
`claude-mods` de GitHub (l0cu/claude-mods), amb l'última versió de `main`, i,
si ve de qualsevol altre lloc, desinstal·la'l i instal·la'l des d'allà. Fes
servir només l'ordre `claude plugin` des del shell; no editis a mà res de
`~/.claude`.

1. Executa `claude --version`. Si `claude` no és al PATH, atura't i digues-me
   que escrigui jo això i després `/reload-plugins`:
     /plugin marketplace add l0cu/claude-mods
     /plugin install usage@claude-mods
2. Executa `claude plugin list --json` i `claude plugin marketplace list --json`.
   Apunta't cada plugin instal·lat amb `id` `usage@<marketplace>`, amb la seva
   `version` i el seu `scope`, i l'origen de cadascun d'aquests marketplaces.
   Una entrada apunta a GitHub quan el seu marketplace és `claude-mods` i
   aquest marketplace té `source: github` i `repo: l0cu/claude-mods`.
3. Si el marketplace `claude-mods` existeix però no apunta a GitHub (una
   carpeta local, un altre repositori, una URL), ensenya'm el seu origen i
   tots els altres plugins instal·lats des d'ell (`<nom>@claude-mods`), i
   pregunta'm abans de canviar res: s'ha de treure i tornar a afegir des de
   GitHub. Espera la meva resposta; si et dic que no, atura't.
4. Desinstal·la cada entrada que no apunti a GitHub:
   `claude plugin uninstall usage@<marketplace> --scope <el seu scope>`. Si el
   seu scope no és `user`, `project` ni `local`, o l'ordre falla, ensenya'm
   l'entrada i l'error i atura't.
5. Si `claude-mods` no apunta a GitHub, executa
   `claude plugin marketplace remove claude-mods` (només si al pas 3 t'he dit
   que sí). Si ara no hi és, executa
   `claude plugin marketplace add l0cu/claude-mods`. Després executa
   `claude plugin marketplace update claude-mods`.
6. Llegeix `version` de
   `<installLocation de claude-mods>/usage/.claude-plugin/plugin.json`: és la
   versió que hi ha ara a GitHub.
7. Executa `claude plugin list --json` i busca `usage@claude-mods`:
   - si no hi és: `claude plugin install usage@claude-mods`
   - si té una versió més antiga: `claude plugin update usage@claude-mods`
   - si té la mateixa versió: no cal instal·lar res.
   Si alguna ordre et demana confirmar una ordre declarada pel marketplace, no
   passis `-y`: ensenya-me-la i espera.
8. Torna a executar les dues llistes i comprova: `claude-mods` té
   `source: github` i `repo: l0cu/claude-mods`; l'única entrada `usage@…` és
   `usage@claude-mods`, amb `enabled: true` i la versió del pas 6.
9. Respon-me amb el que has trobat, el que has desinstal·lat o tret, i la
   versió d'abans, la d'ara i la de GitHub. Si el pas 3 ha llistat altres
   plugins, digues-me que els torni a instal·lar des de GitHub. Recorda'm que
   faci `/reload-plugins` a cada sessió oberta (terminal, VS Code i Desktop) o
   que n'obri de noves, perquè Claude no pot escriure aquesta ordre, i que
   comprovi a `/plugin` que l'actualització automàtica de `claude-mods` està
   activada.
```

</details>

### Actualitzar usage demanant-ho a Claude

Enganxa això en una sessió; n'hi ha prou amb una, des de qualsevol lloc.

<details>
<summary>Prompt: actualitzar <code>usage</code></summary>

```text
Actualitza el plugin `usage` del marketplace `claude-mods` (GitHub:
l0cu/claude-mods) a l'última versió de `main`, i comprova-ho. Fes servir només
l'ordre `claude plugin` des del shell; no editis a mà res de `~/.claude`.

1. Executa `claude --version`. Si `claude` no és al PATH, atura't i digues-me
   que escrigui jo `/plugin marketplace update claude-mods` i després
   `/reload-plugins`.
2. Executa `claude plugin marketplace list --json` i comprova que hi ha
   `claude-mods` amb `source: github` i `repo: l0cu/claude-mods`. Si no hi és,
   afegeix-lo amb `claude plugin marketplace add l0cu/claude-mods`. Si hi és
   però apunta a un altre lloc, atura't i explica-m'ho.
3. Executa `claude plugin marketplace update claude-mods`.
4. Llegeix `version` de
   `<installLocation de claude-mods>/usage/.claude-plugin/plugin.json`: és la
   versió que hi ha ara a GitHub.
5. Executa `claude plugin list --json` i busca `usage@claude-mods`:
   - si no hi és: `claude plugin install usage@claude-mods`
   - si hi és amb una versió més antiga: `claude plugin update usage@claude-mods`
   - si ja té la mateixa versió: no cal fer res.
   Si alguna ordre et demana confirmar una ordre declarada pel marketplace, no
   passis `-y`: ensenya-me-la i espera.
6. Torna a executar `claude plugin list --json` i comprova que
   `usage@claude-mods` té la versió del pas 4 i `enabled: true`.
7. Respon-me amb la versió d'abans, la d'ara i la de GitHub. Recorda'm que faci
   `/reload-plugins` a cada sessió oberta (terminal, VS Code i Desktop) o que
   n'obri de noves: Claude no pot escriure aquesta ordre per mi.
```

</details>

---

## e2e-progress

`e2e-progress@claude-mods` · carpeta [`e2e-progress/`](e2e-progress/) ·
[CHANGELOG](CHANGELOG.md) · [README complet](e2e-progress/README.md) (en
anglès)

Una banda groga a sobre del quadre de text amb el progrés d'una execució de
Playwright engegada des de la sessió: les proves fetes del total, les fallades,
les flaky i les saltades, el percentatge fet, el temps i la prova que corre
ara. Quan l'execució acaba, la banda diu com ha acabat i s'hi queda un minut;
si en dos minuts no s'ha escrit res, es torna grisa i diu `stalled?`.

### Com funciona

En obrir la sessió, el plugin posa `PW_TEST_REPORTER` i `E2E_PROGRESS_FILE` al
procés de Claude Code, així que totes les ordres que s'engeguen des de la
sessió les passen a Playwright, que afegeix el *reporter* del plugin als que
diu la seva configuració. No canvia cap fitxer del projecte ni cap ordre.
`PW_TEST_REPORTER` és una variable interna de Playwright, no documentada
(comprovat amb Playwright 1.64.1).

No fa cap petició de xarxa, i escriu un petit fitxer de progrés per sessió a la
seva carpeta de dades. Els detalls, i com veure una execució del teu propi
terminal, són a [e2e-progress/README.md](e2e-progress/README.md) (en anglès).

### Instal·lar e2e-progress des de GitHub demanant-ho a Claude

Enganxa això en una sessió de qualsevol màquina. Claude instal·la
`e2e-progress` des de GitHub, o l'actualitza si és més antic. Si està
instal·lat des d'un altre lloc (una carpeta local, un altre marketplace o
repositori), Claude el desinstal·la i el torna a instal·lar des de GitHub;
abans de treure un marketplace t'ho pregunta. Claude no pot escriure
`/reload-plugins`, així que t'ho demana i després comprova si la sessió ha
agafat el plugin o en cal una de nova.

<details>
<summary>Prompt: instal·lar <code>e2e-progress</code> des de GitHub</summary>

```text
Assegura't que el plugin `e2e-progress` està instal·lat des del marketplace
`claude-mods` de GitHub (l0cu/claude-mods), amb l'última versió de `main`, i,
si ve de qualsevol altre lloc, desinstal·la'l i instal·la'l des d'allà; després
comprova que funciona en aquesta sessió. Fes servir només l'ordre
`claude plugin` des del shell; no editis a mà res de `~/.claude`.

1. Executa `claude --version`. Si `claude` no és al PATH, atura't i digues-me
   que escrigui jo això i després `/reload-plugins`:
     /plugin marketplace add l0cu/claude-mods
     /plugin install e2e-progress@claude-mods
2. Executa `claude plugin list --json` i `claude plugin marketplace list --json`.
   Apunta't cada plugin instal·lat amb `id` `e2e-progress@<marketplace>`, amb
   la seva `version` i el seu `scope`, i l'origen de cadascun d'aquests
   marketplaces. Una entrada apunta a GitHub quan el seu marketplace és
   `claude-mods` i aquest marketplace té `source: github` i
   `repo: l0cu/claude-mods`.
3. Si el marketplace `claude-mods` existeix però no apunta a GitHub (una
   carpeta local, un altre repositori, una URL), ensenya'm el seu origen i
   tots els altres plugins instal·lats des d'ell (`<nom>@claude-mods`), i
   pregunta'm abans de canviar res: s'ha de treure i tornar a afegir des de
   GitHub. Espera la meva resposta; si et dic que no, atura't.
4. Desinstal·la cada entrada que no apunti a GitHub:
   `claude plugin uninstall e2e-progress@<marketplace> --scope <el seu scope>`.
   Si el seu scope no és `user`, `project` ni `local`, o l'ordre falla,
   ensenya'm l'entrada i l'error i atura't.
5. Si `claude-mods` no apunta a GitHub, executa
   `claude plugin marketplace remove claude-mods` (només si al pas 3 t'he dit
   que sí). Si ara no hi és, executa
   `claude plugin marketplace add l0cu/claude-mods`. Després executa
   `claude plugin marketplace update claude-mods`.
6. Llegeix `version` de
   `<installLocation de claude-mods>/e2e-progress/.claude-plugin/plugin.json`:
   és la versió que hi ha ara a GitHub.
7. Executa `claude plugin list --json` i busca `e2e-progress@claude-mods`:
   - si no hi és: `claude plugin install e2e-progress@claude-mods`
   - si té una versió més antiga:
     `claude plugin update e2e-progress@claude-mods`
   - si té la mateixa versió: no cal instal·lar res.
   Si alguna ordre et demana confirmar una ordre declarada pel marketplace, no
   passis `-y`: ensenya-me-la i espera.
8. Torna a executar les dues llistes i comprova: `claude-mods` té
   `source: github` i `repo: l0cu/claude-mods`; l'única entrada
   `e2e-progress@…` és `e2e-progress@claude-mods`, amb `enabled: true` i la
   versió del pas 6.
9. Respon-me amb el que has trobat, el que has desinstal·lat o tret, i la
   versió d'abans, la d'ara i la de GitHub. Si el pas 3 ha llistat altres
   plugins, digues-me que els torni a instal·lar des de GitHub. Recorda'm que
   comprovi a `/plugin` que l'actualització automàtica de `claude-mods` està
   activada. Després demana'm que escrigui `/reload-plugins` en aquesta sessió
   i que et contesti "fet": tu no pots escriure aquesta ordre. Espera la meva
   resposta.
10. Quan et contesti, executa una ordre de shell nova que mostri les variables
    d'entorn `PW_TEST_REPORTER` i `E2E_PROGRESS_FILE`:
    - si hi són totes dues, `PW_TEST_REPORTER` acaba en
      `e2e-progress/<versió del pas 6>/hooks/progress-reporter.mjs` (amb
      qualsevol barra) i `E2E_PROGRESS_FILE` acaba en
      `progress-<id d'aquesta sessió>.json`: digues-me que el plugin ja és actiu
      aquí, i que una execució de Playwright que comenci des d'aquesta sessió
      (`npx playwright test`, `npm run e2e`…) mostra una banda groga sobre el
      prompt.
    - si no hi són, o apunten a una altra versió: digues-me que el plugin està
      instal·lat però aquesta sessió no l'ha agafat, i que he d'obrir una sessió
      nova (terminal, VS Code o Desktop) perquè sigui actiu.
    No posis tu aquestes variables: la banda només llegeix el fitxer quan les ha
    posades el plugin.
```

</details>

---

## pr-status

`pr-status@claude-mods` · carpeta [`pr-status/`](pr-status/) ·
[CHANGELOG](CHANGELOG.md) · [README complet](pr-status/README.md) (en
anglès)

El pull request (GitHub) o merge request (GitLab) de la branca de la sessió,
amb la icona de GitHub del seu estat (obert, esborrany, fusionat, tancat), el
seu número (`#97`, `!12`) i el seu títol, que hi enllacen. Després, els teus
altres pull requests o merge requests oberts o en esborrany del mateix
repositori, cadascun amb la seva icona i el seu enllaç: com a molt cinc, i
després `+N`. GitHub es llegeix amb `gh`, i GitLab amb `glab`.

- **Terminal:** a la dreta del peu del quadre de text, després dels modes de la
  sessió, amb el títol de la branca tallat a 40 columnes i els altres només amb
  el número, sense títol. El terminal no dibuixa la icona: el número pren el
  color de l'estat.
- **Claude Code Desktop, VS Code i l'app de Claude del mòbil:** la banda a sobre
  del quadre de text, una fila per pull request o merge request amb la seva
  icona i el seu títol, perquè allà la dreta del peu del quadre de text no té
  lloc per a ells.

### Com el troba

Agafa l'enllaç que `gh pr create`, `glab mr create` o `git push` escriuen a la
sessió, i demana a `gh pr view` (a GitLab, `glab mr view`) el de la branca en
començar la sessió i cada cop que la branca canvia. Un d'obert o en esborrany
es torna a consultar cada dos minuts fins que es fusiona o es tanca, i un cop
fusionat o tancat es queda dos segons després de deixar la seva branca. Els
teus altres els llista `gh pr list --author @me` (a GitLab,
`glab mr list --author @me`) en començar la sessió, quan la branca canvia,
cada dos minuts i després d'una ordre `gh pr` o `glab mr`. Sense `gh` o `glab`
amb la sessió iniciada, només troba els que crea la sessió, i es queden amb
l'estat amb què es van crear.

Només executa `git branch --show-current`, `gh pr view`, `gh pr list`,
`glab mr view` i `glab mr list`, no fa cap petició de xarxa pròpia i no escriu
cap fitxer. Els detalls són a [pr-status/README.md](pr-status/README.md) (en
anglès).

### Instal·lar pr-status des de GitHub demanant-ho a Claude

Enganxa això en una sessió de qualsevol màquina. Claude instal·la `pr-status`
des de GitHub, o l'actualitza si és més antic. Si està instal·lat des d'un
altre lloc (una carpeta local, un altre marketplace o repositori), Claude el
desinstal·la i el torna a instal·lar des de GitHub; abans de treure un
marketplace t'ho pregunta. Claude no pot escriure `/reload-plugins`, així que
t'ho demana.

<details>
<summary>Prompt: instal·lar <code>pr-status</code> des de GitHub</summary>

```text
Assegura't que el plugin `pr-status` està instal·lat des del marketplace
`claude-mods` de GitHub (l0cu/claude-mods), amb l'última versió de `main`, i,
si ve de qualsevol altre lloc, desinstal·la'l i instal·la'l des d'allà. Fes
servir només l'ordre `claude plugin` des del shell; no editis a mà res de
`~/.claude`.

1. Executa `claude --version`. Si `claude` no és al PATH, atura't i digues-me
   que escrigui jo això i després `/reload-plugins`:
     /plugin marketplace add l0cu/claude-mods
     /plugin install pr-status@claude-mods
2. Executa `claude plugin list --json` i `claude plugin marketplace list --json`.
   Apunta't cada plugin instal·lat amb `id` `pr-status@<marketplace>`, amb la
   seva `version` i el seu `scope`, i l'origen de cadascun d'aquests
   marketplaces. Una entrada apunta a GitHub quan el seu marketplace és
   `claude-mods` i aquest marketplace té `source: github` i
   `repo: l0cu/claude-mods`.
3. Si el marketplace `claude-mods` existeix però no apunta a GitHub (una
   carpeta local, un altre repositori, una URL), ensenya'm el seu origen i
   tots els altres plugins instal·lats des d'ell (`<nom>@claude-mods`), i
   pregunta'm abans de canviar res: s'ha de treure i tornar a afegir des de
   GitHub. Espera la meva resposta; si et dic que no, atura't.
4. Desinstal·la cada entrada que no apunti a GitHub:
   `claude plugin uninstall pr-status@<marketplace> --scope <el seu scope>`. Si
   el seu scope no és `user`, `project` ni `local`, o l'ordre falla, ensenya'm
   l'entrada i l'error i atura't.
5. Si `claude-mods` no apunta a GitHub, executa
   `claude plugin marketplace remove claude-mods` (només si al pas 3 t'he dit
   que sí). Si ara no hi és, executa
   `claude plugin marketplace add l0cu/claude-mods`. Després executa
   `claude plugin marketplace update claude-mods`.
6. Llegeix `version` de
   `<installLocation de claude-mods>/pr-status/.claude-plugin/plugin.json`:
   és la versió que hi ha ara a GitHub.
7. Executa `claude plugin list --json` i busca `pr-status@claude-mods`:
   - si no hi és: `claude plugin install pr-status@claude-mods`
   - si té una versió més antiga: `claude plugin update pr-status@claude-mods`
   - si té la mateixa versió: no cal instal·lar res.
   Si alguna ordre et demana confirmar una ordre declarada pel marketplace, no
   passis `-y`: ensenya-me-la i espera.
8. Torna a executar les dues llistes i comprova: `claude-mods` té
   `source: github` i `repo: l0cu/claude-mods`; l'única entrada `pr-status@…`
   és `pr-status@claude-mods`, amb `enabled: true` i la versió del pas 6.
9. Executa `gh --version` i `gh auth status`, i `glab --version` i
   `glab auth status`, i digues-me si cadascun hi és i té la sessió iniciada:
   GitHub es llegeix amb `gh`, i GitLab amb `glab` (amb la sessió iniciada, o
   amb un `GITLAB_TOKEN`). Sense, el plugin només troba els pull requests o
   merge requests creats des de la sessió, no en segueix l'estat, i no mostra
   cap dels meus altres.
10. Respon-me amb el que has trobat, el que has desinstal·lat o tret, i la
    versió d'abans, la d'ara i la de GitHub. Si el pas 3 ha llistat altres
    plugins, digues-me que els torni a instal·lar des de GitHub. Recorda'm que
    comprovi a `/plugin` que l'actualització automàtica de `claude-mods` està
    activada, i demana'm que escrigui `/reload-plugins` en aquesta sessió: tu
    no pots escriure aquesta ordre. Un cop fet, una branca amb un pull request
    mostra el seu número i el seu títol: a Claude Code Desktop, VS Code i l'app
    de Claude del mòbil, amb la icona, a la banda a sobre del quadre de text; al
    terminal, sense icona, a la dreta del peu del quadre de text.
```

</details>

---

## Publicar una versió nova (mantenidors)

`main` és el que reben els usuaris, des d'aquest marketplace i des del
directori de plugins, així que els canvis només hi arriben amb un pull request.

Cada plugin és a la seva carpeta (`usage/`, `e2e-progress/`, `pr-status/`), la
que diu la seva entrada a `.claude-plugin/marketplace.json`; un plugin nou s'hi
afegeix.

1. Obre una issue per al canvi, sub-issue de la seva èpica al
   [tauler claude-mods](https://github.com/users/l0cu/projects/3) (un
   `type: fix` pot anar sol; les plantilles són a `.github/ISSUE_TEMPLATE/`). A la seva branca,
   `<issue>-<tipus>-<slug>`, fes el canvi al plugin, dins de la seva carpeta, i
   passa'n els tests: `claude plugin test <plugin>`.
2. Puja la `version` de `<plugin>/.claude-plugin/plugin.json` segons el tipus
   de la issue: el número del mig per a un `type: feat` (0.6.x → 0.7.0),
   l'últim per a qualsevol altre (0.6.4 → 0.6.5); una correcció que necessita
   una ordre o un disparador nou per funcionar continua sent una correcció.
   Claude Code només actualitza un plugin si la versió canvia.
3. Afegeix una secció `## <plugin> <versió>` al `CHANGELOG.md`. Si ha canviat
   el que fa el plugin, actualitza també `<plugin>/README.md`: només
   s'instal·la la carpeta del plugin, i per tant és el README que Claude Code
   mostra del plugin instal·lat. La seva secció en aquest README i al
   `README.md` és un resum: no diu res fals, i esmenta cada ordre que executa
   el plugin i cada lloc on es mostra; quan, cada quant i els casos límit es
   queden al README del plugin.
4. Obre un pull request que tanqui la issue (`Closes #<issue>`). El workflow
   `plugin` comprova el Markdown (`node scripts/check-docs.mjs`: enllaços i
   àncores, i que els dos README vagin a la par), valida el marketplace i tots
   els plugins que llista (també amb les comprovacions del directori de
   plugins), en passa els tests i falla si un plugin ha canviat sense una
   versió nova i la seva entrada al CHANGELOG (un plugin nou només necessita
   l'entrada).
5. Fes-ne el merge. El workflow etiqueta cada versió nova
   `<plugin>--v<versió>`, i el directori de plugins l'agafa de `main` tot sol.

## Llicència

MIT, vegeu [LICENSE](LICENSE).
