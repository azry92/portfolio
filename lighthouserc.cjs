const pipeline = require('./pipeline.json');

const remote = process.env.BASE_URL;
const base = remote ? remote.replace(/\/$/, '') : `http://127.0.0.1:${pipeline.port}`;
const budgets = pipeline.lighthouse;

module.exports = {
	ci: {
		collect: {
			url: pipeline.routes.map((r) => base + r),
			startServerCommand: remote ? undefined : pipeline.preview,
			startServerReadyPattern: pipeline.readyPattern,
			numberOfRuns: 3,
			settings: { preset: 'desktop' },
		},
		assert: {
			assertions: Object.fromEntries(
				Object.entries(budgets).map(([cat, min]) => [`categories:${cat}`, ['error', { minScore: min }]]),
			),
		},
		upload: { target: 'filesystem', outputDir: '.lighthouseci' },
	},
};
