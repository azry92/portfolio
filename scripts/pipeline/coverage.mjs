#!/usr/bin/env node
// Coverage floor that only moves up.
//   node scripts/pipeline/coverage.mjs check    fail if coverage < floor in pipeline.json (CI)
//   node scripts/pipeline/coverage.mjs ratchet  raise the floor to current coverage (run locally, commit)
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const mode = process.argv[2] ?? 'check';
const cfgPath = new URL('../../pipeline.json', import.meta.url);
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
const summaryPath = new URL('../../coverage/coverage-summary.json', import.meta.url);
const metrics = ['lines', 'branches', 'functions', 'statements'];

if (!existsSync(summaryPath)) {
	console.error('coverage/coverage-summary.json missing. Run: npm run test:unit -- --coverage');
	process.exit(1);
}
const total = JSON.parse(readFileSync(summaryPath, 'utf8')).total;
const floor = cfg.coverage.floor;
const target = cfg.coverage.target ?? {};

const rows = metrics.map((m) => {
	const pct = total[m].pct === 'Unknown' ? 0 : Number(total[m].pct);
	return { m, pct, floor: floor[m] ?? 0, target: target[m] ?? null, ok: pct + 1e-9 >= (floor[m] ?? 0) };
});

const table = [
	'| metric | coverage | floor | target |',
	'|---|---|---|---|',
	...rows.map((r) => `| ${r.m} | ${r.ok ? '✅' : '❌'} ${r.pct.toFixed(1)}% | ${r.floor}% | ${r.target ?? '—'}% |`),
].join('\n');
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### L1 coverage\n\n${table}\n`);

if (mode === 'ratchet') {
	let raised = false;
	for (const r of rows) {
		const next = Math.floor(r.pct * 10) / 10;
		if (next > r.floor) {
			floor[r.m] = next;
			raised = true;
		}
	}
	if (raised) {
		writeFileSync(cfgPath, JSON.stringify(cfg, null, '\t') + '\n');
		console.log('Floor raised in pipeline.json. Commit it.');
	} else console.log('Floor unchanged.');
	process.exit(0);
}

const failed = rows.filter((r) => !r.ok);
if (failed.length) {
	console.error(`Coverage dropped below floor: ${failed.map((r) => `${r.m} ${r.pct}% < ${r.floor}%`).join(', ')}`);
	process.exit(1);
}
