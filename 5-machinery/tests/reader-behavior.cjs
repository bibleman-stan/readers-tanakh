const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');
const html = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
const chapter = require('../../data/search_index.json').v.slice(0, 2);

test('line views count Hebrew spans and reject unsafe starts without repairing them', () => {
  const ctx = vm.createContext({});
  vm.runInContext(html.match(/^function divideHebrew\([^]*?^}/m)[0], ctx);
  const page = fs.readFileSync('books/genesis/genesis-02.html', 'utf8');
  const verse = page.split('id="v-2-22"')[1].split('</div>')[0];
  const words = [...verse.matchAll(/<span class="he">(.*)<\/span>/g)]
    .flatMap(row => [...row[1].matchAll(/<span>(.*?)<\/span>/g)].map(m => m[1]));
  assert.equal(words.length, 13);
  const layers = require('../../data/layers/genesis.json');
  assert.match(html, /<option value="clause_atom">Clauses<\/option>/);
  assert.doesNotMatch(html, /<option value="clause">/);
  for (const [name, lengths] of [['clause', [5,5,3]], ['half_verse', [10,3]],
    ['clause_atom', [5,4,1,3]], ['sentence', [10,3]], ['atnah', [10,3]]]) {
    const lines = ctx.divideHebrew(words, layers[name]['2:22']);
    assert.deepEqual(lines.map(line => line.length), lengths, name);
    assert.deepEqual(lines.flat(), words);
  }
  for (const bad of [undefined, [], [0], [2], [1,14], [1,5,4], [1,2,2], [1,1.5], [1,'2']]) {
    assert.equal(ctx.divideHebrew(words, bad), null);
  }
});

test('an internal break leaves the other starts intact, but ambiguity still withholds the verse', () => {
  const gen = require('../../data/layers/genesis.json');
  const ex = require('../../data/layers/exodus.json');
  const sam = require('../../data/layers/2samuel.json');
  assert.deepEqual(gen.clause_atom['7:16'], [1,2,7,11]);
  assert.equal(gen.omitted.clause_atom['7:16'], 1);
  assert.deepEqual(ex.sentence['30:8'], [1,8]);
  assert.equal(ex.omitted.sentence['30:8'], 1);
  assert.equal(sam.clause_atom['5:2'], undefined);
  assert.equal(gen.clause_atom['4:8'], undefined);
});

test('every opening is a line or a marker at the same word after maqqef', () => {
  const ctx = vm.createContext({});
  for (const name of ['divideHebrew', 'layoutHebrew']) {
    vm.runInContext(html.match(new RegExp('^function '+name+'[(][^]*?^}', 'm'))[0], ctx);
  }
  const index = require('../../data/search_index.json');
  const tables = index.bookIds.map(book => require('../../data/layers/'+book+'.json'));
  const totals = {clause_atom: 0, sentence: 0, half_verse: 0, atnah: 0};
  for (const [book, c, v, text] of index.v) {
    const words = text.split(' ').map((textContent, i) => ({textContent, n:i+1}));
    for (const name of Object.keys(totals)) {
      const ref = c+':'+v;
      const starts = tables[book][name][ref];
      if (!starts) continue;
      const {lines, marks} = ctx.layoutHebrew(words, starts);
      const actual = Array.from(lines, line => line[0].n);
      for (const word of marks) {
        assert.ok(words[word.n-2].textContent.endsWith('־'));
        actual.push(word.n);
      }
      assert.deepEqual(actual.sort((a,b) => a-b), starts, index.bookIds[book]+' '+ref+' '+name);
      assert.deepEqual(Array.from(lines.flat()), words);
      totals[name] += marks.size;
    }
  }
  assert.deepEqual(totals, {clause_atom:492, sentence:59, half_verse:0, atnah:0});
});

test('a saved line view survives reload and an obsolete value defaults to Reader', () => {
  const storage = new Map();
  const noop = () => {};
  let change;
  const divisionSelect = {
    options: [{value:'reader'}, {value:'clause_atom'}],
    addEventListener: (type, fn) => { if (type === 'change') change = fn; }
  };
  const ctx = vm.createContext({
    divisionSelect, refreshDivision: noop, setTextSize: noop, LAYER_DEFAULTS: {},
    document: {getElementById: noop, body: {classList: {toggle: noop}}},
    localStorage: {setItem: (k,v) => storage.set(k,v), getItem: k => storage.get(k)}
  });
  vm.runInContext(html.match(/^function readSetting\([^]*?^}/m)[0], ctx);
  vm.runInContext(html.match(/^function saveSetting\([^]*?^}/m)[0], ctx);
  vm.runInContext(html.match(/^function loadSettings\([^]*?^}/m)[0], ctx);
  vm.runInContext(html.match(/^divisionSelect.addEventListener\('change'[^]*?^}\);/m)[0], ctx);
  ctx.loadSettings();
  assert.equal(divisionSelect.value, 'reader');
  divisionSelect.value = 'clause_atom';
  change();
  divisionSelect.value = 'reader';
  ctx.loadSettings();
  assert.equal(divisionSelect.value, 'clause_atom');
  storage.set('tanakh-division', 'obsolete');
  ctx.loadSettings();
  assert.equal(divisionSelect.value, 'reader');
  Object.defineProperty(ctx, 'localStorage', {get() { throw Error('Access denied'); }});
  divisionSelect.value = 'clause_atom';
  change();
  ctx.loadSettings();
  assert.equal(divisionSelect.value, 'reader');
});

test('every TAHOT X word is marked, and nothing else changes', () => {
  const ctx = vm.createContext({});
  vm.runInContext(html.match(/^const GREEK_WORDS = [^]*?^};/m)[0].replace('const ', 'var ') +
    html.match(/^function markGreekWords\([^]*?^}/m)[0], ctx);
  const letters = text => text.normalize('NFD').replace(/[^\u05d0-\u05ea ]/g, '');
  const found = {};
  let words = 0, chapters = 0;
  for (const book of fs.readdirSync('books')) for (const file of fs.readdirSync('books/' + book)) {
    if (!file.endsWith('.html')) continue;
    const page = fs.readFileSync('books/' + book + '/' + file, 'utf8');
    const marked = ctx.markGreekWords(page, book, +file.match(/(\d+)\.html$/)[1]);
    assert.equal(marked.replace(/<span class="from-greek"[^>]*>/g, '<span>'), page, file);
    chapters++;
    for (const verse of marked.split('<div class="verse" id="').slice(1)) {
      const here = [...verse.matchAll(/<span class="from-greek"[^>]*>(.*?)<\/span>/g)].map(m => letters(m[1]));
      if (here.length) found[book + verse.match(/^v(-\d+-\d+)/)[1]] = here.join(' ');
      words += here.length;
    }
  }
  assert.deepEqual([chapters, Object.keys(found).length, words], [929, 36, 152]);
  assert.equal(found['genesis-4-8'], 'נלכה השדה');
  assert.equal(found['1samuel-13-1'], 'שלשים וארבעים');
  assert.equal(found['daniel-3-7'], 'וסופניה');
  assert.equal(found['psalms-145-13'], 'נאמן יהוה בכל דבריו וחסיד בכל מעשיו');
});

test('the favicon is published with all three sizes', () => {
  const ico = fs.readFileSync('favicon.ico');
  assert.match(html, /rel="icon" href="favicon\.ico"/);
  assert.match(fs.readFileSync('.github/site-files.txt', 'utf8'), /^favicon\.ico\r?$/m);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 3);
  for (const [i, size] of [16,32,48].entries()) {
    const entry = 6 + i * 16;
    const offset = ico.readUInt32LE(entry + 12);
    assert.equal(ico[entry], size);
    assert.equal(ico.readUInt32BE(offset + 16), size);
    assert.equal(ico.readUInt32BE(offset + 20), size);
  }
});

test('the reader adds one English note per marked verse even with Modern off', () => {
  const {ctx} = reader();
  ctx.document.createElement = () => ({setAttribute(k,v) { this[k] = v; }});
  const notes = [];
  const verses = [0,1].map(i => ({append: note => notes.push([i,note])}));
  ctx.finishChapter({querySelectorAll(selector) {
    assert.equal(selector, '.from-greek');
    return [0,0,1].map(i => ({closest: () => verses[i]}));
  }});
  assert.deepEqual(notes.map(([i]) => i), [0,1]);
  for (const [,note] of notes) {
    assert.equal(note.className, 'source-note');
    assert.equal(note.role, 'note');
    assert.equal(note.lang, 'en');
    assert.equal(note.dir, 'ltr');
    assert.match(note.textContent, /Leningrad Codex/);
  }
});

function reader() {
  const pending = [], container = {querySelectorAll: () => []}, loading = {}, scrolls = [];
  const noop = () => {};
  const ctx = vm.createContext({
    document: {getElementById: id => id === 'text-container' ? container : {style: loading}},
    navigationId: 0, currentView: 'reader', BOOKS: {genesis: {name: 'Genesis'}}, bookCache: {}, aidOn: false,
    setHash: noop, updateTopbarForView: noop, updateNavButtons: noop, updateFloatNav: noop,
    prefetchAdjacentChapters: noop, refreshDivision: noop, sizeReaderBar: noop, markGreekWords: text => text,
    scrollToChapter: c => scrolls.push(c),
    fetch: () => new Promise((resolve, reject) => pending.push({
      finish: text => resolve({ok: true, text: () => text}),
      finishJson: data => resolve({ok: true, json: () => data}), reject
    })),
    saveRecentSearch: noop, getCorpusAllowedBooks: () => null, expandLemma: () => null,
    renderFilteredResults: noop, renderBookChart: noop, updateClearFiltersVisibility: noop,
    lastSearchQuery: '', searchIndex: []
  });
  for (const name of ['navigate','chapterUrl','chapterCacheKey','fetchChapterHtml',
    'finishChapter','loadChapter','stripDiacritics','escapeHtml','hasBooleanOps',
    'hasWildcards','buildWildcardRegex','getWords','termWordPositions','nearMatchSets',
    'parseBooleanQuery','performSearch','highlightWords','highlightSearchResult']) {
    const match = html.match(new RegExp('^(?:async )?function '+name+'[(][^]*?^}', 'm'));
    assert.ok(match, name);
    vm.runInContext(match[0], ctx);
  }
  ctx.searchIndex = chapter.map(([, , verse, text, enText]) => ({
    verse, text, enText, textStripped: ctx.stripDiacritics(text), enTextLower: enText.toLowerCase()
  }));
  return {ctx,pending,container,loading,scrolls};
}

test('opening a verse from the home page measures the visible toolbar before scrolling', async () => {
  const {ctx, pending} = reader();
  const steps = [];
  ctx.currentView = 'toc';
  ctx.hideAllViews = () => {};
  ctx.document.body = {classList: {remove() {}}};
  ctx.setReaderChrome = show => steps.push(show ? 'visible' : 'hidden');
  ctx.sizeReaderBar = () => steps.push('measure');
  ctx.scrollToVerse = (c, v) => steps.push([c,v]);
  ctx.refreshDivision = verse => steps.push(['anchor', verse]);
  const open = ctx.navigate('genesis', 2, 22);
  pending[0].finish('Genesis 2');
  await open;
  assert.deepEqual(steps, ['visible','measure',[2,22],['anchor',22]]);
});

test('verse reload ignores saved pixels through pageshow and then restores browser history behavior', () => {
  const init = html.match(/^\(function init\(\) \{[^]*?^\}\)\(\);/m)[0];
  for (const verse of [22, null]) {
    let show, later, atNavigation;
    const noop = () => {};
    const history = {scrollRestoration: 'auto'};
    vm.runInNewContext(init, {
      loadSettings: noop, loadTradition: noop, buildLandingBooks: noop, buildTocSections: noop,
      applyTraditionToDom: noop, hideLanding: noop, document: {getElementById: () => null},
      parseHash: () => ({view: 'reader', book: 'genesis', chapter: 2, verse}),
      history, navigate: () => { atNavigation = history.scrollRestoration; },
      window: {addEventListener(name, fn, options) {
        assert.equal(name, 'pageshow');
        assert.equal(options.once, true);
        show = fn;
      }},
      setTimeout(fn) { later = fn; }
    });
    assert.equal(atNavigation, verse ? 'manual' : 'auto');
    if (verse) {
      show();
      assert.equal(history.scrollRestoration, 'manual');
      later();
      assert.equal(history.scrollRestoration, 'auto');
    } else assert.equal(show, undefined);
  }
});

test('a verse link retries after reflow unless the reader scrolled during loading', async () => {
  for (const moved of [false, true]) {
    const {ctx, container, pending} = reader();
    const steps = [];
    const preceding = {id: 'v-1-30', getBoundingClientRect: () => ({top: 150, bottom: 695})};
    Object.assign(container, {
      dataset: {}, querySelector: () => ({}), querySelectorAll: s => s === '.verse' ? [preceding] : [],
      replaceChildren: () => steps.push('render')
    });
    Object.assign(ctx, {
      currentBook: 'genesis', currentChapter: 1, divisionRequest: 0,
      divisionCache: new Map(), divisionSelect: {value: 'clause_atom'},
      bookCache: {'genesis:1':'chapter'}, readerTop: () => 150,
      scrollToVerse: (c,v) => steps.push([c,v]),
      window: {scrollY: 500, scrollBy: () => steps.push('keep position')}
    });
    ctx.document.createElement = () => ({content: {querySelectorAll: () => []}});
    ctx.document.getElementById = id => id === 'text-container' ? container : preceding;
    vm.runInContext(html.match(/^async function refreshDivision\([^]*?^}/m)[0], ctx);
    const loading = ctx.refreshDivision(31);
    if (moved) ctx.window.scrollY -= 200;
    pending[0].finishJson({clause_atom: {'1:31':[1,5]}});
    pending[1].finishJson({clause_atom: {'1:31':[6,8]}});
    await loading;
    assert.ok(ctx.divisionCache.has('genesis'));
    assert.deepEqual(steps, ['render', moved ? 'keep position' : [1,31]]);
  }
});

for (const outcome of ['finish','reject']) {
  test('older chapter cannot replace newer text on '+outcome, async () => {
    const {ctx,pending,container,scrolls} = reader();
    const first = ctx.navigate('genesis',1);
    const second = ctx.navigate('genesis',2);
    pending[1].finish('two');
    await second;
    pending[0][outcome]('one');
    await first;
    assert.equal(container.innerHTML,'two');
    assert.deepEqual(scrolls,[2]);
  });
}
test('Forward from the chapter grid opens the chapter again', () => {
  const listener = html.match(/^window[.]addEventListener[(]'hashchange'[^]*?^}[)];/m);
  assert.ok(listener);
  for (const [view, expected] of [['chapters', 1], ['toc', 1], ['reader', 0]]) {
    let run, opened = 0;
    vm.runInNewContext(listener[0], {
      window: {addEventListener: (_, f) => { run = f; }},
      parseHash: () => ({view: 'reader', book: 'genesis', chapter: 1, verse: null}),
      currentView: view, currentBook: 'genesis', currentChapter: 1,
      hideLanding: () => {}, navigate: () => { opened++; }
    });
    run();
    assert.equal(opened, expected, view);
  }
});
test('older request cannot dismiss the current loading indicator', async () => {
  const {ctx,pending,loading} = reader();
  const first = ctx.navigate('genesis',1);
  const second = ctx.navigate('genesis',2);
  pending[0].finish('one');
  await first;
  assert.equal(loading.display,'block');
  pending[1].finish('two');
  await second;
});
for (const [query,expected] of [
  ['"in the beginning"',[1]], ['created OR darkness',[1,2]], ['God NEAR1 created',[1]],
  ['NOT darkness',[1]], ['NOT ברא',[2]], ['בראשית',[1]], ['"בראשית ? אלהים"',[1]],
  ['"beginning ? created"',[1]], ['created darkness',[]],
  ['ברא AND created',[1]], ['אלהים NOT created',[2]], ['ברא OR darkness',[1,2]], ['הארץ NEAR3 in',[]]
]) {
  test('Genesis 1:1–2 search '+query, () => {
    const {ctx} = reader();
    ctx.performSearch(query);
    assert.deepEqual(Array.from(ctx.lastHits, h => h.verse),expected);
  });
}
test('a search in both languages shows the text that has the word', () => {
  const {ctx} = reader();
  const sides = query => {
    ctx.performSearch(query);
    return Array.from(ctx.lastHits, h => [h.verse, h._matchHe, h._matchEn]);
  };
  assert.deepEqual(sides('ברא OR darkness'), [[1,true,false],[2,false,true]]);
  assert.deepEqual(sides('ברא AND created'), [[1,true,true]]);
  assert.deepEqual(sides('"ברא אלהים" AND "god created"'), [[1,true,true]]);
  assert.deepEqual(sides('NOT ברא AND NOT created'), [[2,true,false]]);
  // A word under NOT, or in a branch that failed, earns no place on the card.
  assert.deepEqual(sides('ברא OR NOT created'), [[1,true,false],[2,true,false]]);
  assert.deepEqual(sides('NOT ברא OR created'), [[1,false,true],[2,true,false]]);
  assert.deepEqual(sides('(ברא AND absentword) OR created'), [[1,false,true]]);
});
test('Boolean terms and verse words use the same punctuation rules', () => {
  const {ctx} = reader();
  const matches = q => ctx.parseBooleanQuery(q).matcher("lord, god tubal-cain father's house");
  assert.equal(matches("father's AND house"), true);
  assert.equal(matches("father’s NEAR1 house"), true);
  assert.equal(matches('Tubal-cain AND house'), true);
  assert.equal(matches('lord, AND god'), true);
  assert.equal(matches('cain AND house'), false);
  assert.equal(matches('NOT ,'), false);
  ctx.performSearch('על־פני AND תהום');
  assert.deepEqual(Array.from(ctx.lastHits, h => h.verse), [2]);
  const pair = ctx.parseBooleanQuery('על־פני NEAR1 תהום').matcher;
  assert.equal(pair('על־פני תהום'), true);
  assert.equal(pair('על־ פני תהום'), true);
  assert.equal(pair('על דבר פני תהום'), false);
});

test('implicit and explicit AND consume the entire expression', () => {
  const {ctx} = reader();
  const matches = q => ctx.parseBooleanQuery(q).matcher('god created light');
  assert.equal(matches('created NOT darkness AND absentword'), false);
  assert.equal(matches('created NOT darkness AND light'), true);
  assert.equal(matches('created light NEAR1 absentword'), false);
  assert.equal(matches('absentword OR created light AND god'), true);
  assert.equal(matches('created NOT (light OR darkness)'), false);
});

test('NEAR uses only positive positions from successful operands', () => {
  const {ctx} = reader();
  const matches = q => ctx.parseBooleanQuery(q).matcher('ברא אלהים god created the heaven and the earth');
  assert.equal(matches('(created AND absentword) NEAR1 God'), false);
  assert.equal(matches('God NEAR1 (created AND absentword)'), false);
  assert.equal(matches('((created AND absentword) OR earth) NEAR1 God'), false);
  assert.equal(matches('(created NOT darkness) NEAR1 God'), true);
  assert.equal(matches('NOT darkness NEAR3 God'), false);
  assert.equal(matches('God NEAR3 NOT darkness'), false);
  assert.equal(matches('(אלהים OR created) NEAR1 God'), true);
  assert.equal(matches('אלהים NEAR100 God'), false);
  assert.equal(matches('"אלהים god" AND created'), false);
  assert.equal(matches('"god created" NEAR1 the'), true);
  assert.equal(matches('(god NEAR1 created) NEAR1 earth'), false);
  assert.equal(ctx.parseBooleanQuery('(god NEAR1 created) NEAR1 earth')
    .matcher('god created the heaven and god earth'), false);
});

test('invalid Boolean queries cannot silently broaden a search', () => {
  const {ctx} = reader();
  for (const query of ['god ) AND missing','(god','god OR','god AND','NOT','NOT ()',
    'god OR NOT','god NEAR2','god OR "unfinished','god OR ""','god AND OR light']) {
    assert.equal(ctx.parseBooleanQuery(query).matcher('god created light'), false, query);
  }
});

test('an unfinished search says what to add, and a finished one does not', () => {
  const {ctx} = reader(), elements = {};
  ctx.document.getElementById = id => elements[id] ||= {style: {}};
  vm.runInContext(html.match(/^function renderFilteredResults[(][^]*?^}/m)[0], ctx);
  const status = query => {
    ctx.performSearch(query);
    assert.equal(ctx.lastHits.length, 0, query);
    return elements['search-status'].textContent;
  };
  for (const [query, hint] of [
    ['god AND', 'Add a word after AND.'], ['god OR ', 'Add a word after OR.'],
    ['NOT', 'Add a word after NOT.'], ['god NOT', 'Add a word after NOT.'],
    ['god NEAR5', 'Add a word after NEAR5.'], ['god AND NOT', 'Add a word after NOT.'],
    ['AND god', 'Add a word before AND.'], ['(OR god)', 'Add a word before OR.'],
    ['god AND OR light', 'Add a word between AND and OR.'], ['(god AND) light', 'Add a word after AND.'],
    ['(god', 'Add a closing parenthesis.'], ['(god OR', 'Add a word after OR.'],
    ['NOT ()', 'Add a word after the opening parenthesis.'], ['god AND (', 'Add a word after the opening parenthesis.'],
    ['god)', 'Remove the extra closing parenthesis.'], [')god', 'Remove the extra closing parenthesis.'],
    ['""', 'Add a word between the quotation marks.'], ['god AND ""', 'Add a word between the quotation marks.'],
    ['"in the', 'Add a closing quotation mark.'], ['\u201cin the', 'Add a closing quotation mark.'],
    ['god AND "in the', 'Add a closing quotation mark.'],
    ['god AND ...', 'Enter a search word in place of the punctuation.'],
    ['god AND *', 'Use * or ? in a single quoted phrase with a word.'],
    ['"god ? the" OR "earth"', 'Use * or ? in a single quoted phrase with a word.'],
    ['created "in the', 'Add a closing quotation mark.'],
    ['"ברא created"', 'Search for Hebrew and English words separately, joined by AND.'],
    ['absentword', 'No results found.'], ['god AND absentword', 'No results found.'],
    ['"absent phrase"', 'No results found.']
  ]) assert.equal(status(query), hint, query);
});

test('wildcards require a word before searching or saving history', () => {
  const {ctx} = reader();
  const elements = new Map();
  ctx.document.getElementById = id => {
    if (!elements.has(id)) elements.set(id, {});
    return elements.get(id);
  };
  const saved = [];
  ctx.saveRecentSearch = q => saved.push(q);
  for (const q of ['"god ? the"', '"על־פני ?"', '"and * earth"']) {
    ctx.performSearch(q);
    assert.ok(ctx.lastHits.length, q);
  }
  const count = saved.length;
  for (const q of ['"*"', '"?"', '“? *”', '"* , ?"', '"־ ?"', '*', '?']) {
    ctx.performSearch(q);
    assert.equal(ctx.lastHits.length, 0, q);
    assert.equal(ctx.lastSearchTerms.length, 0, q);
    assert.match(elements.get('search-status').textContent, /word/i, q);
    assert.equal(saved.length, count, q);
  }
});

test('a quoted phrase beside another term behaves like explicit AND', () => {
  const {ctx} = reader();
  const hits = q => {
    ctx.performSearch(q);
    return Array.from(ctx.lastHits, h => [h.verse, h._matchHe, h._matchEn]);
  };
  for (const [a,b] of [['created','"in the beginning"'], ['ברא','“in the beginning”'],
    ['"the heaven"','"the earth"'], ['earth','"על־פני תהום"']]) {
    const explicit = hits(a + ' AND ' + b);
    assert.equal(explicit.length, 1, a);
    assert.deepEqual(hits(a + ' ' + b), explicit);
    assert.deepEqual(hits(b + ' ' + a), explicit);
  }
  assert.deepEqual(hits('created "beginning in the"'), []);
  assert.deepEqual(hits('absentword "in the beginning"'), []);
});

test('every kind of search uses the same word rules', () => {
  const {ctx} = reader();
  const verses = query => {
    ctx.performSearch(query);
    return Array.from(ctx.lastHits, h => h.verse);
  };
  for (const query of ['על־פני','על־ פני','על פני','עַל־פְּנֵי','"על־פני"','"על־ פני"','"על פני"',
    '"על־פני תהום"','"על־פני ?"','"על ? תהום"','תהום׃']) assert.deepEqual(verses(query), [2], query);
  assert.deepEqual(verses('פני־על'), []);
  // A joined pair is not found where its two words stand apart (Genesis 7:4).
  ctx.searchIndex.push({verse: 4, text: 'על הארץ מעל פני', enText: '', textStripped: 'על הארץ מעל פני', enTextLower: ''});
  for (const query of ['על־פני','על־ פני','עַל־ פְּנֵי','"על־ פני"','על־ פני NEAR9 תהום']) assert.deepEqual(verses(query), [2], query);
  assert.deepEqual(verses('על פני'), [2,4]);
  ctx.searchIndex.pop();
  assert.deepEqual(verses('הארץ׃'), [1]);
  for (const query of ['""','"','"׃"']) assert.deepEqual(verses(query), [], query);
  assert.deepEqual(verses('"in the beginning" "the earth"'), [1]);
  // As typed by a phone, and across the punctuation of the verse.
  assert.deepEqual(verses('\u201cin the beginning\u201d'), [1]);
  assert.deepEqual(verses('"form, and void; and"'), [2]);
  assert.deepEqual(verses('"form and void and"'), [2]);
  assert.deepEqual(verses(', ,'), []);
  // A quoted phrase is whole words; an ordinary English search is not.
  assert.deepEqual(verses('"he beginning"'), []);
  assert.deepEqual(verses('beginn'), [1]);
  assert.deepEqual(verses('In — the beginning'), [1]);
});
test('only the words that matched are marked', () => {
  const {ctx} = reader();
  const marks = (query, side) => {
    ctx.performSearch(query);
    const hit = ctx.lastHits[0], text = side === 'he' ? hit.text : hit.enText;
    const html = ctx.highlightWords(text, side === 'he' ? hit._hitsHe : hit._hitsEn);
    assert.equal(html.replace(/<\/?mark>/g, ''), text);
    return Array.from(html.matchAll(/<mark>(.*?)<\/mark>/g), m => ctx.getWords(ctx.stripDiacritics(m[1]))[0]);
  };
  assert.deepEqual(marks('ברא', 'he'), ['ברא']);
  assert.deepEqual(marks('ברא AND created', 'he'), ['ברא']);
  assert.deepEqual(marks('ברא AND created', 'en'), ['created']);
  assert.deepEqual(marks('NOT darkness', 'en'), []);
  assert.deepEqual(marks('"god created" NEAR2 heaven', 'en'), ['created','heaven']);
  assert.deepEqual(marks('"god created" NEAR2 the', 'en'), ['the','god','created','the']);
});
test('unpointed query marks the full pointed word', () => {
  const {ctx} = reader();
  const word = chapter[0][3].split(' ')[0];
  assert.equal(ctx.highlightSearchResult(word,['בראשית']),'<mark>'+word.normalize('NFC')+'</mark>');
});
