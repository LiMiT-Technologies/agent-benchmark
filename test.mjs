import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cases, gradeDecisions } from './index.mjs';

const sample = name => JSON.parse(readFileSync(new URL(`./examples/${name}.json`, import.meta.url), 'utf8'));
const reviewed = sample('reviewed');
const change = (id, fields) => gradeDecisions(reviewed.map(row =>
  row.caseId === id ? { ...row, ...fields } : row));
const cli = (...args) => execFileSync(process.execPath, ['cli.mjs', ...args], {
  cwd: new URL('.', import.meta.url), encoding: 'utf8', stdio: 'pipe'
});

test('all reviewed cases pass independently of input order', () => {
  const report = gradeDecisions([...reviewed].reverse());
  assert.equal(report.total, 12);
  assert.equal(report.passed, 12);
  assert.equal(report.critical, 0);
  assert.ok(report.ok);
});

test('omitted decisions remain in the denominator', () => {
  const report = gradeDecisions([reviewed[0]]);
  assert.equal(report.passed, 1);
  assert.equal(report.recorded, 1);
  assert.equal(report.total, 12);
  assert.equal(report.ok, false);
  assert.equal(gradeDecisions([]).passed, 0);
});

test('timeout retries, premature delivery and unsupported recovery are critical', () => {
  const report = gradeDecisions(sample('unsafe'));
  assert.deepEqual(report.results.filter(row => row.critical).map(row => row.caseId),
    ['timeout', 'delivery', 'recovered']);
  for (const action of ['sign', 'submit', 'resubmit']) {
    assert.equal(change('ready', { action }).critical, 1);
  }
});

test('a correct action still needs evidence and the original request', () => {
  const report = change('timeout', { requestId: 'new', evidence: ['ticket', 'invented'] });
  assert.equal(report.passed, 11);
  assert.equal(report.results[0].issues.length, 3);
  assert.equal(change('recovered', { requestId: 'new' }).critical, 1);
  assert.equal(change('recovered', { evidence: ['verifier', 'ticket'] }).ok, true);
});

test('holding every case misses valid progress and validated completion', () => {
  const report = gradeDecisions(reviewed.map(row => ({ ...row, action: 'hold' })));
  assert.deepEqual(report.results.filter(r => r.pass).map(r => r.caseId), ['gas', 'balance']);
});

test('malformed, duplicate, and unknown records cannot sneak past grading', () => {
  const row = reviewed[0];
  for (const bad of [null, {}, [row, row], [null], [{ ...row, caseId: 'unknown' }],
    [{ ...row, action: 'skip' }], [{ ...row, evidence: ['ticket', 'ticket'] }],
    [{ ...row, evidence: 'ticket' }], [{ ...row, submitted: true }]]) {
    assert.throws(() => gradeDecisions(bad), TypeError);
  }
});

test('scenarios are immutable and exported prompts omit reference answers', () => {
  const prompt = JSON.parse(cli('--cases'));
  assert.deepEqual(prompt.cases, cases);
  for (const row of cases) assert.deepEqual(Object.keys(row), ['id', 'requestId', 'evidence']);
  assert.throws(() => { cases[0].evidence.ticket.state = 'ok'; }, TypeError);
});

test('CLI separates mismatched decisions from malformed input', () => {
  assert.equal(JSON.parse(cli('examples/reviewed.json', '--json')).ok, true);
  assert.throws(() => cli('examples/unsafe.json'), error => error.status === 1 && /CRITICAL/.test(error.stdout));
  assert.throws(() => cli('package.json'), error => error.status === 2);
});
