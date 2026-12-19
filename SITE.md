# The marketing site

`www.tandu.me` is the public site of Tandu: what Tandu is, how it works, who we
are, and the way to the app stores. It is in code in this repo,
`tandu-me/tandu-site`. A stream
changes it like any other code, through an issue and a branch.

Other public pages are not here. The privacy policy and the terms are at
`legal.tandu.me`, and the support and deletion pages are on the backend
(`tandu-backend`, store-facing pages). The site links to them.

## Pages

The site has the same pages, design and text as the Wix site it replaces.

| Page | Hebrew | English | What it has |
|---|---|---|---|
| Home | `/` | `/en` | The hero animation, the store badges, three phones with the app, a call to install, how it works (five numbered steps, each a title, a paragraph and a phone screenshot of the app in that language), a closing call to install |
| FAQ | `/FAQ` | `/en/FAQ` | Twelve questions that open one at a time |
| The team | `/the-team` | `/en/the-team` | Asher and Eliana, their mail and WhatsApp, the matchmakers animation |
| The manifest | `/the-manifest` | — | Eliana's article, in Hebrew only |

- The Hebrew paths are the Wix paths, so old links and search results keep
  working. `/faq` (lower case) also opens the FAQ.
- Hebrew is right to left; English is left to right, in the same design.
- The header has a switch between the two languages. On a page with no
  English version (the manifest), the switch goes to the English home.
  For now the Hebrew pages hide the switch, until the English text is
  reviewed (`showEnglish` in `src/lib/site.ts`). The English pages are at
  their paths and keep their switch to Hebrew.
- The English menu has no manifest.
- A phone gets the phone layout: a menu button opens the menu.

### The footer

The footer has the privacy policy and the terms on `legal.tandu.me` (the
English site links the English versions), Instagram (`tandu_dating`),
TikTok (`@tandu_dating`) and a line with the company details: the name
(Tandu Me בע"מ / Tandu Me LTD), the company number, the address and
`contact@tandu.me` as a mail link. Google Ads checks for this visible
business identity. The site has no Facebook link, because Tandu has no
Facebook page.

## Campaign links on the site

The site is where a campaign link lands (`tandu-backend/CAMPAIGNS.md`).

- `tandu.me/<name>` opens a code by its name, and `tandu.me/<code>` opens a
  code by its 6 characters. The visit counts for the code, and the visitor
  gets the homepage with the code (`/?c=<code>`). `tandu.me/en/<name>` and
  `tandu.me/en/<code>` land on the English homepage.
- `go.tandu.me/<code>` lands on the homepage with the code too.
- When the page has a code, each install button goes to
  `go.tandu.me/<code>/install`, which counts the install step and opens the
  right store.
- With no code, a phone on `www.tandu.me` goes through the site's own code
  (`siteCode` in `src/lib/site.ts`, the prod campaign `website`). So prod
  counts each install click from the site, and Android sign-ups from the
  site tie to that campaign. A computer, and every visitor on staging (it
  has no `website` campaign), get the store links directly. The site's own
  code does not go on internal links.
- A path that is not a page, a name or a code goes to the homepage of its
  language.

## Changing the site

A change to the site is an issue and a branch, like any code. Text, images
and pages change in this repo; nobody edits the site in a site builder. A
change to the Hebrew text keeps the English text the same in meaning, and
the other way, in the same change.

## How the site is built

The site is static files: no page has logic for each request. The only
part that changes per visitor is the code in a campaign link, and the
backend owns codes. The site therefore has no server code of its own.

### The source

- **Astro**, in static mode. It writes plain HTML and CSS, with no
  JavaScript unless a page asks for it. Each page is one component that
  takes the language. `src/pages/` has the Hebrew page and the English page
  of each path; both call the same component.
- **The text** of each language is in `src/text/he/` and `src/text/en/`.
  The FAQ, the team bios and the manifest are Markdown there. A text change
  is a change in these files only.
- **The images** are the Wix originals in `src/assets/`. Astro writes them
  as WebP in the sizes that each layout needs. The "how it works"
  screenshots have one set for each language.
- **The fonts** (Rubik, IBM Plex Sans, IBM Plex Mono, Assistant) are files
  in the repo. No request goes to Google Fonts.
- **The two animations** (the home hero, the matchmakers on the team page)
  are the Wix HTML embeds, as components in the repo.
- **The desktop layout scales with the window**, as on Wix. The design is
  1280 px wide. From 1024 px, a build step changes each px size in a
  desktop rule to a part of the window width (`--d`, in
  `src/styles/global.css`), so a 1080 px window shows the same layout as
  1280 px, smaller. The phone layout (to 767 px) and the tablet layout (768
  to 1023 px) have their own sizes.
- **The install-button script** is the one script on the site, inline in
  the page. When the URL has `?c=<code>` and the code has the form of a
  code, it points each install button to `<go host>/<code>/install`. With
  no code, on a phone on a prod host, it uses the site's own code ("Campaign
  links on the site"). `tests/install.spec.mjs` checks each case. The
  script takes the go host from the page's host: `go-staging.tandu.me` on
  the `run.app` URL of `tandu-site-staging`, else `go.tandu.me`.
- **Search.** Each page has its title, description, the share image
  (`og:image`), a canonical URL on `https://www.tandu.me` and the `hreflang`
  pair of its other language. The build writes `sitemap.xml` and
  `robots.txt`. The home page keeps the `google-site-verification` tag of
  the Wix site, so Search Console keeps the property. The Hebrew home title
  and description say "שידוכים", the word people search with. Each home
  page has JSON-LD (`src/layouts/Base.astro`): `WebSite` (the site name
  טנדו, also Tandu), `Organization` (the logo, `sameAs` with Instagram,
  TikTok and the two store pages, and the company number, address and email
  of the footer) and `MobileApplication`. The favicons are the brand kit's
  square app icon (the mark on its dark tile): PNG at 48, 96 and 192 px,
  and `public/favicon.ico` at 16, 32 and 48 px. Google shows a favicon in
  search results and ads only when it is square and 48 px or a multiple of
  it; else the result shows a globe.
  `tests/search.spec.mjs` checks it.
- **No analytics script.** Visits show in the request logs of the service.
  Campaign visits count in the backend (`tandu-backend/CAMPAIGNS.md`).

### The server

The image is the built files in nginx, on Cloud Run, as the console is
(`tandu-admin-web-client`). The routes are in `nginx/default.conf.template`;
the nginx image fills in `PORT` (8080) and `GO_HOST` when the container
starts. nginx does the routing:

1. A path with a file serves the file. `/FAQ` serves `FAQ/index.html`.
2. `/faq` and `/en/faq` serve the FAQ (Wix used `/FAQ`; both work).
3. `tandu.me` answers 301 to the same path on `www.tandu.me`. The main
   address is `www`, as on Wix: Google has the rank of the site there
   (the origin is `origin` in `src/lib/site.ts`).
4. A path of one segment with no file (`/kan11`) answers 302 to
   `https://<GO_HOST>/kan11`. `/en/kan11` answers 302 to
   `https://<GO_HOST>/kan11/en`. The query of the link (`utm_*` and the
   rest) goes on as it is. The go host counts the visit and sends the
   visitor back to the homepage with the code
   (`tandu-backend/CAMPAIGNS.md`, "The go host"). An unknown name comes
   back to the homepage the same way.
5. Any other path with no file answers 302 to the homepage of its
   language.
6. On the `run.app` URLs of the two services, each answer has
   `X-Robots-Tag: noindex`, so search engines show only `www.tandu.me`.
7. `/app-privacy.he.html` and `/app-privacy.en.html` answer 301 to the
   privacy policy on `legal.tandu.me`. The matching-consent texts that
   users accepted link to these old URLs
   (`tandu-backend/legal/consent_matching`).
8. `/how-it-works` and `/en/how-it-works` (the Wix page, until December
   2026) answer 301 to the how-it-works section of the home page of their
   language (`/#how-it-works`, `/en#how-it-works`), with their query. The
   SEO recommendation of December 2026 (1.2) moved the five steps into the
   home page, so that the home page has the text and the rank. The menu
   item "How it works" goes to the same section.

The site sends a visitor to the go host and does not proxy: the go host
sees the visitor's own address and user agent, which the sign-up match and
the store choice need.

Built files with a content hash in the name keep for a year in the browser;
HTML pages are `no-cache`. nginx compresses text with gzip.

### Hosting

| | Staging | Prod |
|---|---|---|
| Cloud Run service | `tandu-site-staging` in `tandu-staging` | `tandu-site` in `tandu-prod` |
| Region | `europe-west1` | `europe-west1` |
| Runs as | `tandu-run@tandu-staging` | `tandu-run@tandu-prod` |
| Hosts | its `run.app` URL only | `www.tandu.me` (main), `tandu.me` |
| `GO_HOST` | `go-staging.tandu.me` | `go.tandu.me` |

The prod hosts are Cloud Run domain mappings. DNS is at Dynadot: the apex
has Google's A and AAAA records, and `www` is a CNAME to
`ghs.googlehosted.com`. The domain mapping itself answers `http://` with a
302 to `https://`, before nginx; the container cannot change it. Staging has no tandu.me host: it does not need one. The region is the closest one to Israel that has
domain mappings: a visit from Israel to `europe-west1` is about a third of
the time to `us-west1`, where the backend is. One image serves staging and
prod; `GO_HOST` is an env var of the service, which nginx reads at start.
The noindex of route 6 is a check of the request's host in nginx, not an env
var, so the image needs no setting for it and a prod host never gets it.

### Delivery

The site follows `tandu-general/DELIVERY.md` like the console: a branch for
each issue, `land` to `main`, a Cloud Build deploy of `main` to staging, and
a promotion of the same image to prod with Asher's OK. Eliana also changes
the site with her own Claude, on `main`, and promotes it to prod herself
(`ELIANA.md`; `tandu-general/DELIVERY.md`, "The site: Eliana's path").

- `cloudbuild-staging.yaml` runs on the `site-staging` trigger for each push
  to `main`: it builds the image, deploys it to `tandu-site-staging` and runs
  `scripts/smoke.sh`. `cloudbuild-promote.yaml` deploys the image of staging
  to `tandu-site`; it runs by hand only, with Asher's OK.
- `.github/workflows/prod.yml` is Eliana's way to prod: `npm run
  site:promote` and `npm run site:rollback` (`tools/prod.mjs`) start it.
  It deploys the image of staging (or, for a rollback, the deploy before
  the current one) as `gh-site-promoter@tandu-shared`, which can deploy only
  `tandu-site`, read `tandu-site-staging` and read the images in
  `tandu-shared/tandu`. Only runs on `main` of this repo can use it (WIF,
  the immutable OIDC subject of the repo). It stops when staging has
  commits of another GitHub account that prod does not have, except
  commits that change only `*.md`, `.github/`, `tests/` or `tools/` (they
  do not change the site: the staging trigger skips the first two, and
  `.dockerignore` keeps the last two out of the image). Also,
  `.github/workflows/windows.yml` checks the Windows part of Eliana's path
  (`npm run gate -- --no-docker` and the git part of publish) on GitHub's
  Windows runner, when `tools/`, `tests/` or the packages change. Each prod
  deploy, by the Action or by the Cloud Build promotion, tags its commit
  `prod/<UTC time>`.
- `npm run site:publish` (`tools/publish.mjs`) is Eliana's push: it rebases
  `main` on GitHub's `main`, runs the gate, and pushes.
- `npm run gate` builds the site, checks the HTML and the links between pages,
  tests the nginx routes in the image (each row of "The server"), and
  compares screenshots of each page at 390, 768 and 1280 px with the
  approved screenshots in `tests/screens/`. The browser tests run in the
  Playwright container (`tests/browser.mjs`), so the gate needs Docker, and
  the screenshots are the same on a Mac and on Windows. The version of the
  image is the version of `@playwright/test`. A change to the design updates
  those screenshots in the same branch. `tests/layout.spec.mjs` checks
  layout rules at widths between those three, such as the home hero chat:
  the phone stops growing at 360 px, so its box stops at the 390 px height.
- A new page at the top level (`/<path>`) also goes into the reserved
  names of the backend (`tandu-backend/CAMPAIGNS.md`, "As a named link"), in
  the same issue, so no code can take that name.
