// Checks the repository's Markdown: every relative link and #anchor resolves; a plugin's own
// Markdown links nothing outside its folder (only that folder is installed, so such a link would
// break in the installed copy); and README.md and README.ca.md have the same headings, by level
// and in order, and the same number of code blocks, so neither translation falls behind; and
// every plan in plans/ is named like its branch and listed in the index of plans/README.md.
// Run by the `check` job (.github/workflows/plugin.yml) and, after each edit of a Markdown file,
// by a Claude Code hook (scripts/claude-post-edit.mjs).
// Adapted from Batusaki/batusaki-website's scripts/check-ai-layer.mjs.
// No dependencies; exits 1 with one line per problem.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
// Folders that are not the repository's own documents: git, dependencies, the types the engine
// regenerates in a .claude-plugin/types/ folder (ignored by .gitignore), and the whole checkouts
// Claude Code's agents make under .claude/worktrees/.
const SKIP = (file, name) => name === '.git' || name === 'node_modules' || /(^|\/)\.claude-plugin\/types$/.test(file) || file === '.claude/worktrees';
const TRANSLATIONS = [['README.md', 'README.ca.md']];

const errors = [];

/** Markdown files under dir, recursively, without entering the SKIP folders. */
function listMd(dir = '') {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => {
    const file = dir ? `${dir}/${d.name}` : d.name;
    if (d.isDirectory()) return SKIP(file, d.name) ? [] : listMd(file);
    return d.isFile() && d.name.endsWith('.md') ? [file] : [];
  });
}

const FENCE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm;
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
// Without fenced code blocks, so their `#` lines are not headings; without inline code too, so
// examples are not checked as links.
const withoutFences = (text) => text.replace(FENCE, '');
const prose = (text) => withoutFences(text).replace(/`[^`\n]*`/g, '');

const headings = (file) => [...withoutFences(read(file)).matchAll(/^(#{1,6})\s+(.+?)\s*#*\s*$/gm)].map((m) => ({ level: m[1].length, text: m[2] }));

/** GitHub's heading anchors: lowercase, punctuation dropped, spaces to hyphens, -1 for repeats. */
function anchors(file) {
  const seen = new Map();
  const out = new Set();
  for (const { text } of headings(file)) {
    const base = text.replace(/`/g, '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '').replace(/ /g, '-');
    const n = seen.get(base) || 0;
    seen.set(base, n + 1);
    out.add(n ? `${base}-${n}` : base);
  }
  return out;
}

/** The plugin folder a file belongs to ('' for the rest of the repository). */
function pluginOf(file) {
  const marketplace = JSON.parse(read('.claude-plugin/marketplace.json'));
  return marketplace.plugins.map((p) => p.source.replace(/^\.\//, '').replace(/\/$/, '')).find((dir) => file.startsWith(`${dir}/`)) ?? '';
}

const files = listMd();

for (const file of files) {
  const plugin = pluginOf(file);
  for (const [, target] of prose(read(file)).matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue; // https:, mailto:…
    const [p, hash] = target.split('#');
    const abs = p ? path.resolve(path.dirname(path.join(ROOT, file)), decodeURIComponent(p)) : path.join(ROOT, file);
    if (plugin && !rel(abs).startsWith(`${plugin}/`) && rel(abs) !== plugin) {
      errors.push(`${file}: ${target} leaves the plugin's folder (${plugin}/), so it breaks once installed: link it on GitHub instead`);
      continue;
    }
    if (!fs.existsSync(abs)) {
      errors.push(`${file}: broken link ${target}`);
      continue;
    }
    const doc = fs.statSync(abs).isDirectory() ? path.join(abs, 'README.md') : abs;
    if (hash && doc.endsWith('.md') && fs.existsSync(doc) && !anchors(rel(doc)).has(decodeURIComponent(hash))) {
      errors.push(`${file}: missing anchor ${target}`);
    }
  }
}

for (const [source, translation] of TRANSLATIONS) {
  const shape = (file) => headings(file).map((h) => '#'.repeat(h.level));
  const [a, b] = [shape(source), shape(translation)];
  const at = a.findIndex((level, i) => level !== b[i]);
  if (a.length !== b.length || at !== -1) {
    const i = at === -1 ? Math.min(a.length, b.length) : at;
    const name = (file, k) => headings(file)[k] ? `"${headings(file)[k].text}"` : '(nothing)';
    errors.push(`${translation}: headings differ from ${source} at heading ${i + 1}: ${name(source, i)} against ${name(translation, i)}`);
  }
  const blocks = (file) => (read(file).match(FENCE) ?? []).length;
  if (blocks(source) !== blocks(translation)) {
    errors.push(`${translation}: ${blocks(translation)} code blocks, ${source} has ${blocks(source)}`);
  }
}

// Every plan is named like its branch and has its line in the index of plans/README.md.
const PLANS = 'plans';
if (fs.existsSync(path.join(ROOT, PLANS, 'README.md'))) {
  const indexed = new Set([...prose(read(`${PLANS}/README.md`)).matchAll(/\]\(([^)#\s]+\.md)\)/g)].map((m) => m[1]));
  for (const file of files.filter((f) => f.startsWith(`${PLANS}/`) && f !== `${PLANS}/README.md`)) {
    const name = file.slice(PLANS.length + 1);
    if (!/^\d+-[a-z]+-[a-z0-9-]+\.md$/.test(name)) errors.push(`${file}: a plan is named like its branch, <issue>-<type>-<slug>.md`);
    if (!indexed.has(name)) errors.push(`${file}: not in the index of ${PLANS}/README.md (add its line there)`);
  }
}

if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  process.exit(1);
}
console.log(`✓ docs: ${files.length} Markdown files, links and anchors resolve, ${TRANSLATIONS.map((t) => t[1]).join(', ')} in step`);
