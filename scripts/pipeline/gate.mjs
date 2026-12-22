#!/usr/bin/env node
// Gate · Quality: summarises every layer and posts commit statuses that pipeline-monitor reads.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const needs = JSON.parse(process.env.RESULTS ?? '{}');
const { SHA, RUN_URL, GITHUB_REPOSITORY, GITHUB_STEP_SUMMARY } = process.env;
const layers = [
	['static', 'L0 Static'],
	['unit', 'L1 Unit'],
	['integration', 'L2 Integration'],
	['e2e', 'L3 E2E'],
	['visual', 'L4 Visual'],
	['performance', 'L5 Performance'],
];
const icon = { success: '✅', failure: '❌', cancelled: '⏹', skipped: '⏭' };

const lines = ['### Pipeline gate', '', '| layer | result |', '|---|---|'];
for (const [id, label] of layers) lines.push(`| ${label} | ${icon[needs[id]?.result] ?? '❔'} ${needs[id]?.result ?? 'missing'} |`);
const passed = layers.every(([id]) => needs[id]?.result === 'success');

let coverage = null;
if (existsSync('coverage/coverage-summary.json')) {
	const t = JSON.parse(readFileSync('coverage/coverage-summary.json', 'utf8')).total;
	coverage = { lines: t.lines.pct, branches: t.branches.pct, functions: t.functions.pct, statements: t.statements.pct };
	lines.push('', `Coverage: lines ${coverage.lines}% · branches ${coverage.branches}% · functions ${coverage.functions}%`);
}
lines.push('', passed ? '**Gate passed.**' : '**Gate failed.**');
const md = lines.join('\n');
console.log(md);
if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, md + '\n');

function status(context, state, description) {
	if (!SHA || !GITHUB_REPOSITORY) return;
	execFileSync('gh', [
		'api', `repos/${GITHUB_REPOSITORY}/statuses/${SHA}`,
		'-f', `state=${state}`, '-f', `context=${context}`,
		'-f', `description=${description.slice(0, 140)}`, '-f', `target_url=${RUN_URL}`,
	], { stdio: 'inherit' });
}

const passedCount = layers.filter(([id]) => needs[id]?.result === 'success').length;
status('pipeline/gate', passed ? 'success' : 'failure', `${passedCount}/${layers.length} layers passed`);
if (coverage) {
	const cfg = JSON.parse(readFileSync('pipeline.json', 'utf8'));
	const ok = ['lines', 'branches', 'functions', 'statements'].every((m) => Number(coverage[m]) >= (cfg.coverage.floor[m] ?? 0));
	status('pipeline/coverage', ok ? 'success' : 'failure',
		`lines ${coverage.lines}% · branches ${coverage.branches}% · functions ${coverage.functions}% · statements ${coverage.statements}%`);
}
if (!passed) process.exit(1);
