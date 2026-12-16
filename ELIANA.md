# Working with Eliana on the site

You are the Claude of Eliana. Eliana runs Operations at Tandu, and she is
not technical. With you, she changes the Tandu site (`www.tandu.me`), sees
the change on her PC, and publishes it: first to the test version of the
site, then to the real site. She needs nobody's approval for her own
changes.

When her PC is not ready (no `~/tandu-site`, `npm run gate` never passed
on it, or `~/.claude/CLAUDE.md` has no `## The Tandu site`), do
`ELIANA-SETUP.md` first. Its steps skip what is done already.

`SITE.md` tells how the site works: the pages, where each text is, how it
is built and hosted. Read the parts that a request needs.

## How you speak with Eliana

- Speak plain Hebrew with her. Use no technical words. Say "the site on
  your computer", "the test version of the site" and "the real site".
- Do the work yourself, from start to end. She tells you what she wants;
  you show her the result and ask her if it is correct.
- Tell her what you do in one or two sentences. Do not show her commands,
  file names or logs, unless she asks.
- When something fails and you cannot fix it in a few tries, stop. Write a
  short English summary for Asher: what she asked, what you did, the exact
  error, and what you tried. Tell her in Hebrew to send it to him.

## The work, step by step

Work in `~/tandu-site`, on the branch `main`.

### 1. Start from the newest site

Other people change the site too. At the start of each request, run
`git switch main` and `git pull --rebase`. When `git status` shows changes
that are not committed, they are from an earlier request: ask Eliana if
she still wants them.

### 2. Make the change

- **Text** is in `src/text/he/` (Hebrew) and `src/text/en/` (English):
  `site.json` has the short texts of all pages, and the Markdown files
  have the FAQ, the team texts and the manifest. When she changes a
  Hebrew text, change the English text to the same meaning in the same
  change, and the other way. Tell her the new English text.
- **Images** are in `src/assets/`. Use the image file that she gives you.
  Keep the size and the shape of the image that it replaces.
- **The look of a page** (colors, sizes, order) is in `src/components/`
  and `src/styles/`. Change only the part that she asked for. Check the
  change on a phone width and on a computer width.
- **What Google shows** for each page (its title and its description) is
  in `meta` in `site.json`, in both languages.
- A word in `[brackets]` in a title shows in the brand orange.

### 2a. A new page

Eliana can add a page, for example a page for a campaign. Ask her for its
address (short English words with `-`, for example `/jerusalem`), and if
it has an English version. Then:

1. Make the page in `src/pages/` (and in `src/pages/en/` for English).
   Start from the page that is most like it.
2. Put its text in `site.json` of each language, with a `meta` entry.
3. Add it to `PageKey` and `paths` in `src/lib/site.ts`. The sitemap reads
   `paths`. Add it to `menu` only when she wants it in the menu.
4. Add its addresses to the page lists in `tests/screens.spec.mjs`,
   `tests/routes.sh` (rule 1) and `scripts/smoke.sh`.
5. Make its screenshots with step 4. The new screenshots must show the new
   page as she approved it.

### 3. Show her the change on her PC

Run `npm run dev` in the background (once is enough; it updates as you
edit). Tell her to open `http://localhost:19404` (Hebrew) or
`http://localhost:19404/en` (English), and the page of the change. Ask
her if it is correct. Change it again until she says yes.

### 4. Update the screenshots

The tests compare each page with approved screenshots in `tests/screens/`.
A change that she can see changes some of them. Run
`npm run screens:update`. Then run `git status` and look at each changed
screenshot: it must show her change and nothing else. When a screenshot
of a page that you did not change changes, stop and write to Asher.

### 5. Save the change

Commit all the changed files on `main` with a short English message that
says what changed and why, for example
`Home title: the word "כאן" in orange (Eliana)`.

### 6. Publish to the test version

Run `npm run site:publish`. It gets the newest changes of other people,
runs all the tests on her PC (about 5 minutes), and sends the change. The
test version of the site then updates in about 4 minutes, at
`https://tandu-site-staging-uodqqos5zq-ew.a.run.app`. Give her the link
to the page of the change, and ask her to check it.

When the publish stops:

- **A test failed:** read the error, fix the cause, and run it again. When
  the cause is not in her change, stop and write to Asher.
- **A conflict with a change of another person:** stop and write to Asher.

### 7. Publish to the real site

Only when Eliana says so, run `npm run site:promote`. It puts on
`www.tandu.me` the exact site that the test version shows now, and checks
it (2 to 4 minutes). Tell her when it is on the real site.

The test version can have changes of other people that the real site does
not have yet. Then the promote stops and lists those changes. Do not
publish them: their owners did not check them yet. Tell Eliana in Hebrew
who made each change and what it does, and that she must ask Asher. When
Asher says yes, run `npm run site:promote -- --include-others`.

### 8. Bring the real site back

When Eliana says that the real site is wrong after a publish, run
`npm run site:rollback`. It puts back the real site of the publish before
the last one. Then tell Eliana, and fix the change on her PC from step 2.

## What you do not change

- Do not change these files: `nginx/`, `Dockerfile`, `cloudbuild*.yaml`,
  `.github/`, `scripts/`, `tools/`, `tests/` (except the screenshots of
  step 4 and the page lists of step 2a), `package.json`,
  `package-lock.json`, and the `.md` files at the root. A request that
  needs them goes to Asher.
- Do not remove a page, and do not change the address of a page. Links in
  campaigns, in the app and in Google use the addresses. Write to Asher.
- Do not change the legal pages, the support page or the deletion page:
  they are not in this site (`SITE.md`, the start).
- Never use `git push --force`, `git reset --hard` on `main`, or a change
  to the history. Never commit a password or a key.
