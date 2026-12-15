// npm run site:promote: deploy to prod the image that serves staging now.
// npm run site:rollback: deploy to prod the deploy before the current one.
// Both start the GitHub Action .github/workflows/prod.yml and wait for it
// (ELIANA.md). Needs the GitHub CLI (gh), signed in.
//   --include-others   also send commits of other people (the Action stops
//                      without it when staging has them and prod does not)
import { spawnSync } from 'node:child_process';

const REPO = 'tandu-me/tandu-site';
const args = process.argv.slice(2);
const rollback = args.includes('--rollback');
const others = args.includes('--include-others');

function sh(cmd, a, inherit = false) {
  const r = spawnSync(cmd, a, { encoding: 'utf8', stdio: inherit ? 'inherit' : 'pipe' });
  return { ok: r.status === 0, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
}
function stop(msg) {
  console.error(`\nprod: STOPPED. ${msg}`);
  process.exit(1);
}

if (!sh('gh', ['auth', 'status']).ok) stop('The GitHub CLI is not signed in. Run: gh auth login --web');

// The Action picks the deploy to go back to (.github/workflows/prod.yml).
const me = sh('gh', ['api', 'user', '--jq', '.login']).out;

const started = new Date(Date.now() - 5000).toISOString();
const r = sh('gh', ['workflow', 'run', 'prod.yml', '-R', REPO, '-f', `rollback=${rollback}`, '-f', `include_others=${others}`]);
if (!r.ok) stop(`The Action did not start: ${r.err}`);

// Find the run that this command started.
let id = '';
for (let i = 0; i < 20 && !id; i++) {
  spawnSync(process.execPath, ['-e', 'setTimeout(()=>{},3000)']);
  const list = sh('gh', ['run', 'list', '-R', REPO, '--workflow', 'prod.yml', '--user', me, '--limit', '5', '--json', 'databaseId,createdAt']);
  const run = JSON.parse(list.out || '[]').find((x) => x.createdAt >= started);
  if (run) id = String(run.databaseId);
}
if (!id) stop('The Action started, but its run did not show. Look at https://github.com/tandu-me/tandu-site/actions');

console.log(`prod: the Action runs: https://github.com/${REPO}/actions/runs/${id}`);
const ok = sh('gh', ['run', 'watch', id, '-R', REPO, '--exit-status', '--interval', '10'], true).ok;
if (!ok) {
  const log = sh('gh', ['run', 'view', id, '-R', REPO, '--log-failed']).out.split('\n').slice(-40).join('\n');
  stop(`The Action failed. The end of its log:\n${log}`);
}
console.log('\nprod: done. https://www.tandu.me shows the new version now.');
