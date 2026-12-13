'use strict';

/* Garde-fou A31 (LOC-3) : aucun caractère de `tester/character-index.json` ne
   doit avoir pour nom anglais ou français son propre point de code (« U+XXXX »).
   Miroir exact de `CharacterIndexNamesTests.cs` côté application Windows. */

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const siteRoot = path.resolve(__dirname, '..', '..');
const index = JSON.parse(readFileSync(path.join(siteRoot, 'tester', 'character-index.json'), 'utf8'));

test('aucun nom Unicode (FR ou EN) de character-index.json ne commence par « U+ »', () => {
  const fautifs = [];
  for (const [char, entry] of Object.entries(index.characters || {})) {
    const en = typeof entry.unicodeName === 'string' ? entry.unicodeName : '';
    const fr = typeof entry.unicodeNameFr === 'string' ? entry.unicodeNameFr : '';
    if (en.startsWith('U+') || fr.startsWith('U+')) {
      fautifs.push(`${entry.codePoint || char} (EN=${JSON.stringify(en)}, FR=${JSON.stringify(fr)})`);
    }
  }
  assert.deepEqual(fautifs, []);
});
