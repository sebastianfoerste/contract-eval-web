import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { label } from '../lib/i18n.ts';
import { orderFindings, riskFindings } from '../lib/inspection.ts';
import { MAX_REVIEW_BYTES, describeProblem, parseReview, scoreOwnReview } from '../lib/own-review.ts';
import { scoreReview } from '../lib/scoring.ts';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const benchmark = JSON.parse(read('../lib/benchmark.json'));
const vectors = JSON.parse(read('./python-parity.json'));
const empty = { clauses: [], risk_flags: [], citations: [] };
const issues = value => parseReview(JSON.stringify(value)).problem.issues;

test('a bundled review pasted as JSON gets the scores Python recorded for it', () => {
  for (const item of benchmark.cases) {
    const { review, problem } = parseReview(JSON.stringify(item.review, null, 2));
    assert.equal(problem, undefined);
    assert.deepEqual(review, item.review);
    const { expected } = vectors.find(vector => vector.caseId === item.id && vector.scenario === 'baseline' && vector.aliases === 'on');
    const run = scoreOwnReview(item, review, benchmark);
    assert.deepEqual(run.scores, expected);
    assert.equal(run.caseId, item.id);
  }
});

test('hand-written reviews of the parity vectors pass the validation and score as in Python', () => {
  const custom = vectors.filter(vector => vector.customReview && vector.aliases === 'on');
  assert.ok(custom.length);
  for (const vector of custom) {
    const item = benchmark.cases.find(entry => entry.id === vector.caseId);
    const { review } = parseReview(JSON.stringify(vector.customReview));
    assert.ok(review, vector.caseId);
    assert.deepEqual(scoreOwnReview(item, review, benchmark).scores, vector.expected);
  }
});

test('the selected case decides the result', () => {
  const [first, second] = benchmark.cases;
  const { review } = parseReview(JSON.stringify(first.review));
  assert.equal(scoreOwnReview(first, review, benchmark).scores.hallucination_count, scoreReview(first.source, first.gold, review).hallucination_count);
  const other = scoreOwnReview(second, review, benchmark);
  assert.equal(other.caseId, second.id);
  assert.ok(other.scores.hallucination_count > scoreReview(first.source, first.gold, review).hallucination_count);
});

test('a result names its inputs and never the bundled fixture as the review', () => {
  const item = benchmark.cases[0];
  const { provenance } = scoreOwnReview(item, parseReview(JSON.stringify(empty)).review, benchmark);
  assert.deepEqual(provenance.hashes, { source: item.hashes.source, gold: item.hashes.gold });
  assert.equal(provenance.sourceCommit, benchmark.sourceCommit);
  assert.ok(!JSON.stringify(provenance).includes(item.hashes.review));
});

test('abstentions may be left out, unknown fields are ignored and a byte order mark is accepted, as in the harness', () => {
  assert.deepEqual(parseReview(JSON.stringify(empty)).review, { ...empty, abstentions: [] });
  assert.deepEqual(parseReview(JSON.stringify({ ...empty, model: 'Sample X' })).review, { ...empty, abstentions: [] });
  assert.deepEqual(parseReview(`\uFEFF${JSON.stringify(empty)}`).review, { ...empty, abstentions: [] });
});

test('empty, oversized and malformed input is refused with its own message', () => {
  for (const text of ['', ' \n\t', '\uFEFF']) assert.equal(parseReview(text).problem.kind, 'empty');
  assert.equal(parseReview(`"${'x'.repeat(MAX_REVIEW_BYTES)}"`).problem.kind, 'size');
  // The limit counts bytes, as a file size does.
  assert.equal(parseReview(`"${'ä'.repeat(MAX_REVIEW_BYTES / 2)}"`).problem.kind, 'size');
  for (const text of ['{', '{"clauses": [],}', 'clauses: []', "{'clauses': []}"]) {
    const { review, problem } = parseReview(text);
    assert.equal(review, undefined);
    assert.equal(problem.kind, 'json');
    assert.ok(describeProblem(problem, 'en').details[0].includes(problem.detail));
  }
  const summaries = ['empty', 'size', 'unreadable'].flatMap(kind => ['en', 'de'].map(locale => describeProblem({ kind }, locale).summary));
  assert.equal(new Set(summaries).size, 6);
});

test('a wrong shape names every place to correct', () => {
  assert.deepEqual(issues([]), [{ path: '', problem: 'type', expected: 'object', received: 'array' }]);
  assert.deepEqual(issues({}).map(issue => [issue.path, issue.problem]), [['clauses', 'missing'], ['risk_flags', 'missing'], ['citations', 'missing']]);
  assert.deepEqual(issues({ ...empty, citations: {} }), [{ path: 'citations', problem: 'type', expected: 'array', received: 'object' }]);
  assert.deepEqual(issues({ ...empty, abstentions: null }), [{ path: 'abstentions', problem: 'type', expected: 'array', received: 'null' }]);
  const flag = { clause_type: 'term', severity: 'high', rationale: 'Sample X' };
  assert.deepEqual(issues({ ...empty, risk_flags: [flag, { ...flag, severity: 'High' }, { clause_type: 'term', rationale: 3 }] }), [
    { path: 'risk_flags[1].severity', problem: 'severity', expected: 'severity', received: 'High' },
    { path: 'risk_flags[2].severity', problem: 'missing', expected: 'severity', received: 'undefined' },
    { path: 'risk_flags[2].rationale', problem: 'type', expected: 'string', received: 'number' },
  ]);
  // A severity that is not text is a wrong type, and a present null is not a missing field.
  assert.deepEqual(issues({ ...empty, risk_flags: [{ ...flag, severity: 3 }, { ...flag, severity: null }] }), [
    { path: 'risk_flags[0].severity', problem: 'type', expected: 'severity', received: 'number' },
    { path: 'risk_flags[1].severity', problem: 'type', expected: 'severity', received: 'null' },
  ]);
});

test('shape errors are explained in both languages and long lists are cut with a count', () => {
  const problem = parseReview(JSON.stringify({ ...empty, risk_flags: [{ clause_type: 'term', severity: 'critical', rationale: '' }] })).problem;
  assert.deepEqual(describeProblem(problem, 'en').details, ['risk_flags[0].severity has the wrong value. Expected: low, medium or high. Found: “critical”.']);
  assert.deepEqual(describeProblem(problem, 'de').details, ['risk_flags[0].severity hat einen falschen Wert. Erwartet: low, medium oder high. Gefunden: “critical”.']);
  const many = describeProblem(parseReview(JSON.stringify({ ...empty, clauses: Array(20).fill(1) })).problem, 'en').details;
  assert.equal(many.length, 9);
  assert.equal(many.at(-1), '12 more not shown.');
});

test('clause names that match inherited object members stay plain text', () => {
  const item = benchmark.cases[0], keys = ['constructor', 'toString', '__proto__'];
  const { review } = parseReview(JSON.stringify({ ...empty, risk_flags: keys.map(clause_type => ({ clause_type, severity: 'low', rationale: '' })) }));
  const run = scoreOwnReview(item, review, benchmark);
  assert.deepEqual(run.scores.risk_false_positives, [...keys].sort());
  for (const row of orderFindings(riskFindings(item.gold, review, run.scores))) for (const locale of ['en', 'de']) assert.equal(typeof label(locale, row.key), 'string');
});

test('an opened review is not sent, stored or put into the address', () => {
  const original = globalThis.fetch;
  let requests = 0;
  globalThis.fetch = () => { requests++; throw new Error('No request expected'); };
  try {
    const item = benchmark.cases[0];
    scoreOwnReview(item, parseReview(JSON.stringify(item.review)).review, benchmark);
    parseReview('{');
  } finally { globalThis.fetch = original; }
  assert.equal(requests, 0);
  // The repository has no browser test setup, so the view is held to the same rule by its source.
  for (const path of ['../lib/own-review.ts', '../components/lab/own-review.tsx']) {
    const found = read(path).match(/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|postMessage|history|cookie|use server|FormData|console)\b|<form\b/g);
    assert.equal(found, null, path);
  }
});
