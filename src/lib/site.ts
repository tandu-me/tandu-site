// Languages, page paths and store links of the site.
import he from '../text/he/site.json';
import en from '../text/en/site.json';

export type Lang = 'he' | 'en';
export type PageKey = 'home' | 'faq' | 'team' | 'manifest';
// A menu item: a page, or 'how', the how-it-works section of the home page.
export type MenuKey = PageKey | 'how';

export const text = { he, en } as const;

// The main address of the site: www, as on Wix, where Google has the rank.
// tandu.me answers 301 to it (SITE.md, "The server").
export const origin = 'https://www.tandu.me';

// The path of each page in each language. The manifest is Hebrew only.
export const paths: Record<PageKey, Record<Lang, string | null>> = {
  home: { he: '/', en: '/en' },
  faq: { he: '/FAQ', en: '/en/FAQ' },
  team: { he: '/the-team', en: '/en/the-team' },
  manifest: { he: '/the-manifest', en: null },
};

// The menu, in reading order. The English menu has no manifest.
export const menu: Record<Lang, MenuKey[]> = {
  he: ['home', 'how', 'faq', 'team'],
  en: ['home', 'how', 'faq', 'team'],
};

// The Hebrew pages show no switch to English until the English text is
// reviewed. The English pages stay at their paths and keep their switch to
// Hebrew. Set to true to show the switch on the Hebrew pages.
export const showEnglish = false;

// How it works is a section of the home page (SEO recommendation 1.2). The
// old /how-it-works and /en/how-it-works answer 301 to it (nginx).
export const howHref = (lang: Lang) => `${paths.home[lang]}#how-it-works`;
export const menuHref = (k: MenuKey, lang: Lang) => (k === 'how' ? howHref(lang) : paths[k][lang]!);

export const other = (lang: Lang): Lang => (lang === 'he' ? 'en' : 'he');

// The link of the language switch: the same page in the other language,
// or that language's home when the page has no version in it.
export const switchPath = (page: PageKey, lang: Lang) => paths[page][other(lang)] ?? paths.home[other(lang)]!;

// The anchor of the closing install section, where each call to action goes.
export const installHref = (lang: Lang) => `${paths.home[lang] === '/' ? '/' : paths.home[lang]}#install`;

export const stores = {
  play: 'https://play.google.com/store/apps/details?id=me.tandu.app',
  apple: 'https://apps.apple.com/il/app/id6798930937',
};

// The site's own campaign code in prod (the campaign `website` of the
// backend). With no code in the URL, a phone visitor's store buttons go
// through it, so prod counts each install from the site (SITE.md, "Campaign
// links on the site"). Staging has no such campaign.
export const siteCode = 'BWKigxD';
export const prodHosts = ['www.tandu.me', 'tandu.me'];

export const social = {
  instagram: 'https://www.instagram.com/tandu_dating/',
  tiktok: 'https://www.tiktok.com/@tandu_dating',
};
