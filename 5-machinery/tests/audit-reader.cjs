const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = path => fs.readFileSync(path, 'utf8');
const index = JSON.parse(read('data/search_index.json'));
const books = read('index.html').matchAll(/'([^']+)':\s*\{\s*name:\s*'([^']+)'[^}]*?chapters:\s*(\d+)/g);
const totals = {books: 0, chapters: 0, verses: 0, lines: 0, dashes: 0, missingEnglishLines: 0};
const missing = [];

// Parse the one-row-per-line markup emitted by build_books.py.
function plain(html) {
  return html.replace(/<[^>]+>/g, '').replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
}

for (const [, slug, name, count] of books) {
  const book = totals.books++;
  assert.equal(index.bookIds[book], slug);
  assert.equal(index.books[book], name);
  const dir = 'books/' + slug + '/';
  const manifest = JSON.parse(read(dir + 'manifest.json'));
  assert.equal(manifest.slug, slug);
  assert.deepEqual(manifest.chapters, Array.from({length: Number(count)}, (_, i) => i + 1));
  for (const chapter of manifest.chapters) {
    const file = dir + slug + '-' + String(chapter).padStart(2, '0') + '.html';
    const html = read(file);
    totals.chapters++;
    assert.ok(html.includes('id="ch-' + chapter + '"'), file);
    const verses = html.split('<div class="verse" id="v-').slice(1);
    assert.ok(verses.length, file);
    for (const [i, block] of verses.entries()) {
      const verse = i + 1;
      const ref = name + ' ' + chapter + ':' + verse;
      assert.ok(block.startsWith(chapter + '-' + verse + '"'), ref);
      const he = [], en = [];
      const lines = block.split('<span class="line">').slice(1);
      assert.ok(lines.length, ref);
      for (const line of lines) {
        totals.lines++;
        const rows = {};
        for (const [, layer, content] of line.matchAll(/<span class="(he|translit|en-inter|en-gloss)">(.*)<\/span>/g)) {
          assert.ok(!(layer in rows), ref + ' duplicate ' + layer);
          rows[layer] = content;
        }
        const sizes = ['he','translit','en-inter'].map(layer => {
          assert.ok(rows[layer], ref + ' missing ' + layer);
          return rows[layer].split('<span').length - 1;
        });
        assert.ok(sizes[0] && new Set(sizes).size === 1, ref + ' word counts ' + sizes);
        he.push(plain(rows.he.replaceAll('</span>', ' ')).replace(/\s+/g, ' ').trim());
        const english = plain(rows['en-gloss'] || '').trim();
        if (english) en.push(english);
        else totals.missingEnglishLines++;
        if (english === '\u2014') totals.dashes++;
      }
      if (!en.length) missing.push(ref);
      assert.deepEqual(index.v[totals.verses++], [book, chapter, verse, he.join(' '), en.join(' ')], ref);
    }
  }
}
assert.equal(totals.books, 39);
assert.equal(totals.chapters, 929);
assert.equal(totals.verses, 23213);
assert.equal(totals.verses, index.v.length);
console.log(totals);
console.log(missing.length, 'verses without English in', new Set(missing.map(ref => ref.split(':')[0])).size, 'chapters');
console.log(missing.join(', '));
assert.equal(totals.missingEnglishLines, 0, 'Every line needs an English row, including explicit dashes');
