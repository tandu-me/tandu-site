// npm run site:publish: Eliana's way to staging (ELIANA.md).
// Takes the newest main, puts her commits on top, runs the full gate, and
// pushes main. The push starts the staging deploy (SITE.md, "Delivery").
// Runs on Windows and on macOS.
import { spawnSync } from 'node:child_process';

const STAGING = 'https://tandu-site-staging-uodqqos5zq-ew.a.run.app';
const windows = process.platform === 'win32';

function git(...args) {
  const r = spawnSync('git', args, { encoding: 'utf8' });
  return { ok: r.status === 0, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
}
function stop(msg) {
  console.error(`\npublish: STOPPED. ${msg}`);
  process.exit(1);
}
function run(cmd, args) {
  return spawnSync(cmd, args, { stdio: 'inherit', shell: windows }).status === 0;
}

if (git('status', '--porcelain').out) stop('There are changes that are not committed. Commit them first.');
if (git('rev-parse', '--abbrev-ref', 'HEAD').out !== 'main') stop('The branch is not main. Run: git switch main');

for (let attempt = 1; attempt <= 3; attempt++) {
  if (!git('fetch', '-q', 'origin', 'main').ok) stop('git fetch failed. Check the internet connection.');
  const before = git('rev-parse', 'HEAD').out;
  if (!git('rebase', '-q', 'origin/main').ok) {
    git('rebase', '--abort');
    stop('Your commits conflict with a newer change on main. Nothing was published.');
  }
  const ahead = git('rev-list', '--count', 'origin/main..HEAD').out;
  if (ahead === '0') {
    console.log('publish: nothing to publish. Staging already has all your commits.');
    process.exit(0);
  }
  if (git('diff', '--quiet', before, 'HEAD', '--', 'package-lock.json').ok === false) {
    console.log('publish: package-lock.json changed, running npm ci');
    if (!run('npm', ['ci', '--no-audit', '--no-fund'])) stop('npm ci failed.');
  }
  console.log(`publish: ${ahead} commit(s) to publish. Running the gate.`);
  if (!run('node', ['tests/gate.mjs'])) stop('The gate failed. Nothing was published.');
  const push = git('push', '-q', 'origin', 'HEAD:main');
  if (push.ok) {
    console.log(`\npublish: done. Main is at ${git('rev-parse', '--short', 'HEAD').out}.`);
    console.log(`Staging updates in about 3 minutes: ${STAGING}`);
    process.exit(0);
  }
  console.log('publish: main changed while the gate ran. Trying again.');
}
stop('main kept changing. Try again in a few minutes.');
