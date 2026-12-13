// html-validate for the gate (tests/gate.mjs runs it on dist/ only).
export default {
  extends: ['html-validate:recommended'],
  rules: {
    // Astro puts the page CSS and the data-* scope attributes inline.
    'no-inline-style': 'off',
    // The header has the same "Main" menu twice: the desktop row and the
    // phone sheet. CSS shows only one at a time, so a screen reader finds one.
    'unique-landmark': 'off',
    // HTML allows an id that starts with a digit; the manifest headings get
    // ids such as "1-פגיעה-...".
    'valid-id': ['error', { relaxed: true }],
  },
};
