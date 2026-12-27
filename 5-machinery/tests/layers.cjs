// Every line opening in data/layers must be a word of its verse on the published page.
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..', '..'), names = ['half_verse', 'sentence', 'clause', 'clause_atom', 'atnah'];
let checked = 0;
const partial = {clause_atom: [0,0], sentence: [0,0]};
const books = fs.readdirSync(path.join(root, 'books')).filter(b => fs.statSync(path.join(root, 'books', b)).isDirectory());
assert.equal(books.length, 39);
for (const book of books) {
  const count = {};
  for (const page of fs.readdirSync(path.join(root, 'books', book)).filter(f => f.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(root, 'books', book, page), 'utf8');
    for (const part of html.split(/(?=<div class="verse" id=")/).slice(1)) {
      const [, c, v] = part.match(/id="v-(\d+)-(\d+)"/);
      count[c + ':' + v] = [...part.matchAll(/<span class="he">(.*)<\/span>\r?\n/g)]
        .reduce((n, m) => n + m[1].split('<span>').length - 1, 0);
    }
  }
  const {omitted, ...layers} = JSON.parse(fs.readFileSync(path.join(root, 'data', 'layers', book + '.json'), 'utf8'));
  assert.deepStrictEqual(Object.keys(omitted).sort(), Object.keys(partial).sort());
  for (const [view, refs] of Object.entries(omitted)) for (const [ref,n] of Object.entries(refs)) {
    assert.ok(Number.isInteger(n) && n > 0 && layers[view][ref]?.length > 1, [book,view,ref]);
    partial[view][0]++;
    partial[view][1] += n;
  }
  assert.deepEqual(Object.keys(layers).sort(), [...names].sort(), book);
  for (const [name, verses] of Object.entries(layers)) for (const [ref, opens] of Object.entries(verses)) {
    const where = [book, ref, name].join(' ');
    assert.ok(count[ref], where);
    assert.equal(opens[0], 1, where);
    assert.ok(opens.every((n, i) => Number.isInteger(n) && n <= count[ref] && (!i || n > opens[i - 1])), where);
    checked++;
  }
  for (const ref of Object.keys(layers.clause)) if (layers.clause_atom[ref])
    assert.ok(layers.clause[ref].every(n => layers.clause_atom[ref].includes(n)), book + ' ' + ref);
}
assert.deepStrictEqual(partial, {clause_atom:[291,310], sentence:[10,12]});
console.log(checked + ' divided verses, every opening is a word of its verse');
