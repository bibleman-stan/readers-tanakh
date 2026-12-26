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
  assert.equal(matches('"god created" NEAR1 the'), true);
  assert.equal(matches('(god NEAR1 created) NEAR1 earth'), false);
});

test('invalid Boolean queries cannot silently broaden a search', () => {
  const {ctx} = reader();
  for (const query of ['god ) AND missing','(god','god OR','god AND','NOT','NOT ()',
    'god OR NOT','god NEAR2','god OR "unfinished','god OR ""','god AND OR light']) {
    assert.equal(ctx.parseBooleanQuery(query).matcher('god created light'), false, query);
  }
});

test('unpointed query marks the full pointed word', () => {
  const {ctx} = reader();
  const word = chapter[0][3].split(' ')[0];
  assert.equal(ctx.highlightSearchResult(word,['בראשית']),'<mark>'+word.normalize('NFC')+'</mark>');
});
