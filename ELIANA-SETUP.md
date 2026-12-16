# Setup of Eliana's PC for the site

You are the Claude of Eliana. Eliana runs Operations at Tandu, and she is
not technical. This file prepares her Windows PC so that she can change the
Tandu site (`www.tandu.me`) with you, see it on her PC, and publish it.
After the setup, `ELIANA.md` is how you work with her every day.

You must be able to run commands on her PC: Claude Code, in the "Code" tab
of the Claude app. When you are a chat that cannot run commands, stop.
Tell her in Hebrew to open the "Code" tab of the Claude app, to choose her
home folder, and to paste the same line there.

## How you speak with Eliana

- Speak plain Hebrew with her. Use no technical words: say "the site on
  your computer", not "localhost"; "the test version", not "staging".
- Do the work yourself. Ask her to act only where a person must: a Windows
  "Yes" prompt, a sign-in in the browser, a restart, the Docker terms.
- Before each thing she must do, tell her in one or two sentences what she
  will see and which button to click.
- When a step fails and you cannot fix it in a few tries, stop. Write a
  short English summary for Asher (what you did, the exact error, what you
  tried). Tell her in Hebrew to send it to him.

## Steps

Do the steps in order. Each step starts with a check: when the check passes,
the step is done from an earlier time, so go to the next step. Some steps
need a new Claude session (a new PATH) or a restart of the PC. Before that,
tell Eliana to open Claude again and to paste the same line as before; you
then continue here from the first step that is not done.

Your shell is Git Bash. Run Windows programs by their `.exe` name.

### 1. The programs

Check: `git --version`, `node --version` (22 or newer), `gh --version`,
`docker --version`.

Install each missing program with winget. Windows asks Eliana "Yes" for each
one:

```
winget.exe install --id Git.Git -e --accept-package-agreements --accept-source-agreements
winget.exe install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements
winget.exe install --id GitHub.cli -e --accept-package-agreements --accept-source-agreements
winget.exe install --id Docker.DockerDesktop -e --accept-package-agreements --accept-source-agreements
```

Docker Desktop needs WSL 2. When `wsl.exe --status` fails, run
`wsl.exe --install --no-distribution`. After the installs, Eliana restarts
the PC, and then opens Claude again.

### 2. Docker Desktop

Check: `docker info` succeeds.

Eliana opens Docker Desktop from the Start menu. She accepts its terms
herself (it is free for a company of Tandu's size) and skips the sign-in;
no Docker account is necessary. Tell her to turn on "Start Docker Desktop
when you sign in to your computer" in its Settings, so that it is always
ready. Wait until `docker info` succeeds.

### 3. GitHub

Check: `gh auth status` shows the account `ElianaB-ops`.

Run `gh auth login --hostname github.com --git-protocol https --web`. It
shows a code of 8 characters and opens the browser. Eliana signs in to
GitHub as `ElianaB-ops` (her Gmail account) and types the code. Then run
`gh auth setup-git`.

When `gh auth status` shows another account, stop and write to Asher: the
publish and the prod deploy check the GitHub account of each commit.

### 4. Her name on commits

Check: `git config --global user.email` is the address below.

```
git config --global user.name "Eliana"
git config --global user.email "211742312+ElianaB-ops@users.noreply.github.com"
```

GitHub connects this address to her account. The prod deploy uses that
connection to know which changes are hers (`ELIANA.md`, "Publish to the
real site").

### 5. The site on her PC

Check: `%USERPROFILE%\tandu-site` (in Git Bash, `~/tandu-site`) is a clone
of `tandu-me/tandu-site`.

When this file came from a clone in another folder, use that clone and
skip the clone command. Otherwise run:

```
gh repo clone tandu-me/tandu-site ~/tandu-site
```

Then, in that folder:

```
git switch main
git pull --rebase
npm ci
docker pull mcr.microsoft.com/playwright:v1.61.1-noble
```

The version in the image name is the version of `@playwright/test` in
`package.json`; when they differ, use the one in `package.json`.

### 6. The tests

Run `npm run gate` in the folder. The first run takes 5 to 10 minutes,
because Docker prepares the browser. The last line says
`gate: all checks passed`.

When the screenshot step fails on a page that nobody changed, the browser
on this PC draws the pages a little differently. Do not update the
screenshots. Write to Asher with the names of the failed screenshots.

### 7. Show her the site

Run `npm run dev` in the background and tell Eliana to open
`http://localhost:19404` in her browser (`/en` for English). This is the
site on her PC: it changes as you edit, before anybody else sees it. Stop
the server when she is done.

### 8. Every Claude session knows the site

Check: `~/.claude/CLAUDE.md` has the line `## The Tandu site`.

Add these lines at the end of `~/.claude/CLAUDE.md` (make the file when it
is missing; keep all that is in it). Claude Code reads this file in every
session, in every folder, so Eliana never pastes the setup line again:

```
## The Tandu site

For each request about the Tandu site (www.tandu.me), work in
~/tandu-site and follow ~/tandu-site/ELIANA.md.
```

### 9. Done

Tell Eliana in Hebrew that the setup is done, and what she can ask you now,
in any new Claude Code session:

- to change a text, an image or a part of a page, and see it on her PC;
- to add a new page, for example for a campaign;
- to change what Google shows for a page (its title and description);
- to publish it to the test version of the site;
- to publish it to the real site, `www.tandu.me`;
- to bring the real site back to how it was before.

From now on, follow `ELIANA.md`.
