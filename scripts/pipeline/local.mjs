#!/usr/bin/env node
// Run the layers on this Mac, in order, and stream each step to pipeline-monitor (if running).
//   npm run pipeline          L0–L5 (L4 visual is CI-only: its baselines are Linux renders)
//   npm run pipeline -- --fast   L0–L2 only
import { spawn } from 'node:child_process';
import { basename } from 'node:path';

const fast = process.argv.includes('--fast');
const MONITOR = process.env.PIPELINE_MONITOR ?? 'http://127.0.0.1:4646';
const repo = basename(process.cwd());
const runId = `local-${Date.now()}`;

const layers = [
	['L0 · Static', ['npm run check', 'npm audit --omit=dev --audit-level=high']],
	['L1 · Unit', ['npm run test:unit -- --coverage', 'node scripts/pipeline/coverage.mjs check']],
	['L2 · Integration', ['npm run build', 'npm run test:integration']],
	['L3 · E2E', ['npx playwright test --project=chromium --project=firefox --project=webkit']],
	['L4 · Visual', null],
	['L5 · Performance', ['npx lhci autorun --config=lighthouserc.cjs']],
];
const plan = fast ? layers.slice(0, 3) : layers;

async function report(body) {
	try {
		await fetch(`${MONITOR}/api/local`, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ repo, runId, ...body }),
			signal: AbortSignal.timeout(800),
		});
	} catch {}
}

const sh = (cmd) =>
	new Promise((res) => spawn(cmd, { shell: true, stdio: 'inherit', env: { ...process.env, FORCE_COLOR: '1' } }).on('close', res));

await report({ event: 'start', layers: plan.map(([n]) => n) });
let failed = null;
for (const [name, cmds] of plan) {
	if (failed || !cmds) {
		await report({ event: 'layer', name, status: 'skipped' });
		continue;
	}
	console.log(`\n\x1b[1m▶ ${name}\x1b[0m`);
	await report({ event: 'layer', name, status: 'in_progress' });
	const t = Date.now();
	let code = 0;
	for (const c of cmds) if ((code = await sh(c)) !== 0) break;
	const status = code === 0 ? 'success' : 'failure';
	await report({ event: 'layer', name, status, ms: Date.now() - t });
	console.log(`${code === 0 ? '\x1b[32m✓' : '\x1b[31m✗'} ${name} (${((Date.now() - t) / 1000).toFixed(1)}s)\x1b[0m`);
	if (code !== 0) failed = name;
}
await report({ event: 'end', status: failed ? 'failure' : 'success' });
if (failed) {
	console.error(`\nStopped at ${failed}. Later layers skipped.`);
	process.exit(1);
}
console.log('\nAll local layers passed.');
