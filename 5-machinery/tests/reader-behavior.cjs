const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');
const html = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
const chapter = require('../../data/search_index.json').v.slice(0, 2);

function reader() {
  const pending = [], container = {}, loading = {}, scrolls = [];
  const noop = () => {};
  const ctx = vm.createContext({
    document: {getElementById: id => id === 'text-container' ? container : {style: loading}},
    navigationId: 0, currentView: 'reader', BOOKS: {genesis: {name: 'Genesis'}}, bookCache: {}, aidOn: false,
    setHash: noop, updateTopbarForView: noop, updateNavButtons: noop, updateFloatNav: noop,
    prefetchAdjacentChapters: noop, scrollToChapter: c => scrolls.push(c),
    fetch: () => new Promise((resolve, reject) => pending.push({
      finish: text => resolve({ok: true, text: () => text}), reject
    })),
    saveRecentSearch: noop, getCorpusAllowedBooks: () => null, expandLemma: () => null,
    renderFilteredResults: noop, renderBookChart: noop, updateClearFiltersVisibility: noop,
    lastSearchQuery: '', searchIndex: []
  });
  for (const name of ['navigate','chapterUrl','chapterCacheKey','fetchChapterHtml',
    'applyAidStateToNewChapter','loadChapter','stripDiacritics','escapeHtml','hasBooleanOps',
    'hasWildcards','buildWildcardRegex','getWords','termWordPositions','nearMatchSets',
    'termMatchesVerse','parseBooleanQuery','performSearch','highlightSearchResult']) {
    const match = html.match(new RegExp('^(?:async )?function '+name+'[(][^]*?^}', 'm'));
    assert.ok(match, name);
    vm.runInContext(match[0], ctx);
  }
  ctx.searchIndex = chapter.map(([, , verse, text, enText]) => ({
    verse, text, enText, textStripped: ctx.stripDiacritics(text), enTextLower: enText.toLowerCase()
  }));
  return {ctx,pending,container,loading,scrolls};
}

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
test('unpointed query marks the full pointed word', () => {
  const {ctx} = reader();
  const word = chapter[0][3].split(' ')[0];
  assert.equal(ctx.highlightSearchResult(word,['בראשית']),'<mark>'+word.normalize('NFC')+'</mark>');
});
