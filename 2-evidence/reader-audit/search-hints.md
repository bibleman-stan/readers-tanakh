# Search checks, 27 December 2026

Compare with `0ba02bda3` using the published search index. The hint change
alone (`3155cdf03`) returned the same hits for 1,500 sampled expressions
against 235 verses. The following repairs deliberately change results.

- Search for `"*"`, `"?"` or `“? *”`. A wildcard needs a word. Clear the
  previous results and chart, show the hint and skip saving the pattern.
  Previously each quoted example returned all 23,213 verses.
- A single quoted pattern still accepts a standalone `?` for one word
  and `*` for one or more. Check `"god ? the"` (193 verses), `"על־פני ?"`
  (126) and `"and * earth"` (432). Wildcard patterns inside Boolean
  expressions are unsupported. Explain that restriction instead of
  dropping the wildcard or treating an operator as part of a phrase.
- Compare `created "in the beginning"` with the same terms in reverse
  order and with explicit AND. All three should find Genesis 1:1.
  Check that an unmatched quotation mark asks for its partner and that
  a subsequent valid search clears the message.

Run `node 5-machinery/tests/reader-behavior.cjs` for regression coverage.
