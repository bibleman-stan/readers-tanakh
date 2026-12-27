// Check the published word spans and KJV counts independently of the generator.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const ctx = vm.createContext({});
vm.runInContext(html.match(/^function englishLineWords\([^]*?^}/m)[0], ctx);
const swap = {nodeType: 1};
const text = data => ({nodeType: 3, data});
const parts = ctx.englishLineWords({querySelectorAll: () => [
  {textContent: 'a firmament,', childNodes: [text('a '), swap, text(',')]},
  {textContent: '—'}, {textContent: 'and so', childNodes: [text('and so')]}
]});
assert.equal(parts.length, 4);
assert.equal(parts[1][0], swap);
assert.equal(parts[1][1], ',');
const published = fs.readFileSync('.github/site-files.txt', 'utf8').split(/\r?\n/);
// Check exact English, including punctuation, on both sides of a moved break.
const examples = new Map([
  ['1samuel 4:18 clause_atom', [0, 'And it came to pass,', 'when he made mention of the ark of God,']],
  ['haggai 1:5 clause_atom', [0, 'Now therefore', 'thus saith the LORD of hosts;']],
  ['haggai 1:5 sentence', [0, 'Now therefore', 'thus saith the LORD of hosts;']],
  ['genesis 1:9 half_verse', [1, 'and it was so.']],
  ['judges 6:38 clause_atom', [0, 'And it was so:', 'for he rose up early on the morrow,']],
  ['exodus 33:5 clause_atom', [5, 'therefore now', 'put off thy ornaments from thee,']],
  ['2chronicles 28:11 clause_atom', [0, 'Now', 'hear me']],
  // Moving "Now" here would simply leave the next row empty.
  ['1samuel 6:7 clause_atom', [0, '', 'Now']],
]);
let total = 0, divided = 0, empty = 0;
for (const book of require('../../data/search_index.json').bookIds) {
  const layers = require('../../data/layers/' + book + '.json');
  const file = 'data/line-aids/' + book + '.json';
  assert.ok(published.includes(file), file);
  const aids = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual(Object.keys(aids).sort(), ['atnah','clause_atom','half_verse','sentence']);
  const dir = 'books/' + book;
  for (const page of fs.readdirSync(dir).filter(f => f.endsWith('.html'))) {
    for (const block of fs.readFileSync(dir + '/' + page, 'utf8').split('<div class="verse" id="v-').slice(1)) {
      const ref = block.split('"')[0].replace('-', ':');
      const where = book + ' ' + ref;
      const rows = cls => [...block.matchAll(new RegExp('class="' + cls + '">(.*)</span>', 'g'))].map(m => m[1]);
      const he = rows('he').flatMap(row => [...row.matchAll(/<span>(.*?)<\/span>/g)].map(m => m[1]));
      for (const cls of ['translit','en-inter']) {
        assert.equal(rows(cls).join('').split('<span class="w').length - 1, he.length, where);
      }
      assert.doesNotMatch(block, /data-orig="[^"]*\s/, where);
      const kjv = rows('en-gloss').map(row => row.replace(/<[^>]+>/g, '').trim())
        .filter(row => row && row !== '—').flatMap(row => row.split(/\s+/));
      for (const [view, table] of Object.entries(aids)) {
        const n = (layers[view][ref] || []).filter(i => i === 1 || !he[i-2].endsWith('־')).length;
        if (n < 2) continue;
        const counts = table[ref];
        const label = where + ' ' + view;
        assert.equal(counts?.length, n, label);
        assert.ok(counts.every(k => Number.isInteger(k) && k >= 0), label);
        assert.equal(counts.reduce((a,b) => a+b, 0), kjv.length, label);
        if (examples.has(label)) {
          const [start, ...expected] = examples.get(label);
          const remaining = kjv.slice();
          const actual = counts.map(n => remaining.splice(0, n).join(' '));
          assert.deepEqual(actual.slice(start, start + expected.length), expected, label);
          examples.delete(label);
        }
        empty += counts.filter(k => !k).length;
        delete table[ref];
        divided++;
      }
      total++;
    }
  }
  for (const table of Object.values(aids)) assert.equal(Object.keys(table).length, 0, book);
}
assert.equal(total, 23213);
assert.equal(examples.size, 0);
console.log({total, divided, empty});
