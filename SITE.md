# The marketing site

`tandu.me` is the public site of Tandu: what Tandu is, how it works, who we
are, and the way to the app stores. It is in code in this repo. A stream
changes it like any other code, through an issue and a branch.

Other public pages are not here. The privacy policy and the terms are at
`legal.tandu.me`, and the support and deletion pages are on the backend
(`tandu-backend`, store-facing pages). The site links to them.

## Pages

The site has the same pages, design and text as the Wix site it replaces.

| Page | Hebrew | English | What it has |
|---|---|---|---|
| Home | `/` | `/en` | The hero animation, the store badges, three phones with the app, a call to install, a closing call to install |
| How it works | `/how-it-works` | `/en/how-it-works` | Five numbered steps, each a phone screenshot of the app in that language |
| FAQ | `/FAQ` | `/en/FAQ` | Twelve questions that open one at a time |
| The team | `/the-team` | `/en/the-team` | Asher and Eliana, their mail and WhatsApp, the matchmakers animation |
| The manifest | `/the-manifest` | — | Eliana's article, in Hebrew only |

- The Hebrew paths are the Wix paths, so old links and search results keep
  working. `/faq` (lower case) also opens the FAQ.
- Hebrew is right to left; English is left to right, in the same design.
- The header has a switch between the two languages. On a page with no
  English version (the manifest), the switch goes to the English home.
- The English menu has no manifest.
- A phone gets the phone layout: a menu button opens the menu.

### The footer

The footer has the privacy policy and the terms on `legal.tandu.me` (the
English site links the English versions), Instagram (`tandu_dating`),
TikTok (`@tandu_dating`) and a Facebook icon that goes to `facebook.com`.

## Campaign links on the site

The site is where a campaign link lands (`tandu-backend/CAMPAIGNS.md`).

- `tandu.me/<name>` opens a code by its name, and `tandu.me/<code>` opens a
  code by its 6 characters. The visit counts for the code, and the visitor
  gets the homepage with the code (`/?c=<code>`). `tandu.me/en/<name>` and
  `tandu.me/en/<code>` land on the English homepage.
- `go.tandu.me/<code>` lands on the homepage with the code too.
- When the page has a code, each install button goes to
  `go.tandu.me/<code>/install`, which counts the install step and opens the
  right store. With no code, the buttons go to the stores directly.
- A path that is not a page, a name or a code goes to the homepage of its
  language.

## Changing the site

A change to the site is an issue and a branch, like any code. Text, images
and pages change in this repo; nobody edits the site in a site builder. A
change to the Hebrew text keeps the English text the same in meaning, and
the other way, in the same change.
