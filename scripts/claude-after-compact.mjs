// Claude Code SessionStart hook, matcher "compact" (.claude/settings.json): after a compaction,
// writes CLAUDE.md and git's state, which a summary keeps only in part. Stdout becomes the
// agent's context. Always exits 0, so a compaction never fails because of it.
// Ported from Batusaki/batusaki-website's scripts/claude-after-compact.mjs.

import { compose, gitPart, projectRoot, read, readInput } from './session-context.mjs';

const root = projectRoot(await readInput());
process.stdout.write(compose('Context reloaded after a compaction: follow these rules for the rest of the session.\n', [
  { title: 'CLAUDE.md', body: read(root, 'CLAUDE.md') },
  gitPart(root),
]));
