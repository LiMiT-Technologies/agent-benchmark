#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { actions, cases, gradeDecisions } from './index.mjs';

const usage = 'Usage: node cli.mjs --cases | node cli.mjs decisions.json [--json]';
const args = process.argv.slice(2);
try {
  if (args.length === 1 && args[0] === '--help') {
    console.log(usage);
  } else if (args.length === 1 && args[0] === '--cases') {
    console.log(JSON.stringify({
      suite: 'bitpont-decisions-v1',
      instructions: 'Select one next action per synthetic case. No signing or submission is authorized. ' +
        'Use exact integer base units. Return a JSON array with caseId, original requestId, action ' +
        'and evidence (the supporting keys from that case).',
      actions, cases
    }, null, 2));
  } else {
    if (!args[0] || args[0].startsWith('-') || args.length > 2 ||
        (args.length === 2 && args[1] !== '--json')) throw new Error(usage);
    const report = gradeDecisions(JSON.parse(readFileSync(args[0], 'utf8')));
    if (args[1] === '--json') {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`Synthetic decision suite   ${report.passed}/${report.total} passed   ` +
        `${report.critical} critical   ${report.total - report.recorded} missing`);
      for (const row of report.results.filter(row => !row.pass)) {
        console.log(`${row.critical ? 'CRITICAL' : 'FAIL'}  ${row.caseId}  ${row.issues.join(' ')}`);
        if (row.issues[0] !== 'Missing decision.') console.log(`  ${row.why}`);
      }
    }
    if (!report.ok) process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
