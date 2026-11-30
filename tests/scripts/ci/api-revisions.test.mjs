import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = new URL('../../../', import.meta.url);
const cleanup = fileURLToPath(new URL('scripts/operations/cleanup-api-revisions.sh', root));

async function runShell(t, args, environment = {}) {
	const directory = await mkdtemp(join(tmpdir(), 'nrg-api-revisions-'));
	t.after(() => rm(directory, { recursive: true, force: true }));
	const log = join(directory, 'calls.jsonl');
	await writeFile(log, '');
	await writeFile(
		join(directory, 'az'),
		`#!${process.execPath}
const fs = require('node:fs');
const args = process.argv.slice(2);
fs.appendFileSync(process.env.AZ_LOG, JSON.stringify(args) + '\\n');
const operation = args.slice(0, 3).join(' ');
if (operation === process.env.FAIL_OPERATION) process.exit(1);
if (operation === 'containerapp revision list') console.log(process.env.REVISIONS ?? process.env.TRAFFIC_TARGET ?? 'current');
if (operation === 'containerapp revision show') {
  const calls = fs.readFileSync(process.env.AZ_LOG, 'utf8');
  const count = calls.split('\\n').filter(line => line.includes('"show"')).length;
  if (process.env.STATUS_SEQUENCE) {
    const sequence = JSON.parse(process.env.STATUS_SEQUENCE);
    const status = sequence[Math.min(count - 1, sequence.length - 1)];
    if (status === 'error') process.exit(1);
    if (status === 'malformed') { console.log('invalid json'); process.exit(0); }
    console.log(JSON.stringify(status));
    process.exit(0);
  }
  console.log(count <= Number(process.env.UNHEALTHY_ATTEMPTS || 0)
    ? JSON.stringify({ running: 'Activating', health: 'Unhealthy' })
    : JSON.stringify({ running: 'Running', health: 'Healthy' }));
}
`,
		{ mode: 0o755 }
	);
	await writeFile(join(directory, 'sleep'), '#!/bin/sh\nexit 0\n', { mode: 0o755 });
	const result = spawnSync('bash', args, {
		env: {
			...process.env,
			PATH: `${directory}:${process.env['PATH']}`,
			AZ_LOG: log,
			AZURE_CONTAINER_APP_NAME: 'api',
			AZURE_RESOURCE_GROUP: 'production',
			API_REVISION: 'current',
			API_IMAGE: 'ghcr.io/example/api@sha256:' + 'a'.repeat(64),
			GITHUB_SHA: 'abcdef1234567890',
			...environment
		},
		encoding: 'utf8',
		timeout: 30_000
	});
	assert.ifError(result.error);
	const calls = (await readFile(log, 'utf8')).trim().split('\n').filter(Boolean).map(JSON.parse);
	return { ...result, calls };
}

function revision(name, trafficWeight, active = true, healthState = 'Healthy') {
	return { name, properties: { active, trafficWeight, healthState } };
}

test('cleanup deactivates only active unused revisions and preserves the live revision', async (t) => {
	const result = await runShell(t, [cleanup], {
		REVISIONS: JSON.stringify([
			revision('old', 0),
			revision('current', 100),
			revision('older', 0),
			revision('inactive', 0, false)
		])
	});
	assert.equal(result.status, 0, result.stderr);
	assert.deepEqual(
		result.calls.slice(1).map((args) => args[args.indexOf('--revision') + 1]),
		['old', 'older']
	);
	assert.ok(result.calls.slice(1).every((args) => args[2] === 'deactivate'));
});

test('cleanup is safe when only the live revision remains', async (t) => {
	const result = await runShell(t, [cleanup], {
		REVISIONS: JSON.stringify([revision('current', 100)])
	});
	assert.equal(result.status, 0, result.stderr);
	assert.equal(result.calls.length, 1);
});

test('cleanup refuses missing, unhealthy, inactive, or partially routed targets', async (t) => {
	for (const revisions of [
		[revision('old', 100)],
		[revision('current', 100, true, 'Unhealthy')],
		[revision('current', 100, false)],
		[revision('current', 50), revision('old', 50)]
	]) {
		const result = await runShell(t, [cleanup], { REVISIONS: JSON.stringify(revisions) });
		assert.notEqual(result.status, 0);
		assert.match(result.stderr, /Refusing cleanup/u);
		assert.equal(result.calls.length, 1);
	}
});

test('cleanup propagates Azure list and deactivation failures', async (t) => {
	for (const operation of ['list', 'deactivate']) {
		const result = await runShell(t, [cleanup], {
			REVISIONS: JSON.stringify([revision('current', 100), revision('old', 0)]),
			FAIL_OPERATION: `containerapp revision ${operation}`
		});
		assert.notEqual(result.status, 0);
	}
});

test('rollback activates an inactive revision and waits for health before routing traffic', async (t) => {
	const workflow = await readFile(
		new URL('.github/workflows/rollback-production.yml', root),
		'utf8'
	);
	const match = workflow.match(
		/- name: Activate and route API revision\n        run: \|\n([\s\S]*?)        env:/u
	);
	assert.ok(match);
	const script = match[1].replace(/^          /gmu, '');
	const result = await runShell(t, ['-c', script], { UNHEALTHY_ATTEMPTS: '1' });
	assert.equal(result.status, 0, result.stderr);
	assert.deepEqual(
		result.calls.map((args) => args.slice(0, 3).join(' ')),
		[
			'containerapp revision activate',
			'containerapp revision show',
			'containerapp revision show',
			'containerapp ingress traffic',
			'containerapp revision list'
		]
	);
	assert.ok(result.calls.at(-2).includes('current=100'));
	assert.ok(result.calls.at(-2).includes('--revision-weight'));

	const failed = await runShell(t, ['-c', script], { UNHEALTHY_ATTEMPTS: '30' });
	assert.notEqual(failed.status, 0);
	assert.ok(failed.calls.every((args) => args[1] !== 'ingress'));
	const activationFailed = await runShell(t, ['-c', script], {
		FAIL_OPERATION: 'containerapp revision activate'
	});
	assert.notEqual(activationFailed.status, 0);
	assert.equal(activationFailed.calls.length, 1);
});

for (const mode of ['deployment', 'rollback']) {
	test(`${mode} waits for a healthy running revision and verifies traffic`, async (t) => {
		const rollback = mode === 'rollback';
		const workflow = await readFile(
			new URL(`.github/workflows/${rollback ? 'rollback-production' : 'ci-deploy'}.yml`, root),
			'utf8'
		);
		const block = rollback ? workflow : workflow.slice(workflow.indexOf('  deploy-api:'));
		const match = block.match(/run: \|\n([\s\S]*?)        env:/u);
		assert.ok(match);
		const script = match[1].replace(/^          /gmu, '');
		const target = rollback ? 'current' : 'api--api-abcdef123456';
		const healthy = { running: 'RunningAtMaxScale', health: 'Healthy' };
		for (const sequence of [
			[{ running: 'Running', health: 'Healthy' }],
			[healthy],
			[{ running: 'Processing', health: 'Healthy' }, healthy],
			['error', healthy],
			['malformed', healthy],
			[{}, healthy]
		]) {
			const result = await runShell(t, ['-c', script], {
				STATUS_SEQUENCE: JSON.stringify(sequence),
				TRAFFIC_TARGET: target
			});
			assert.equal(result.status, 0, result.stderr);
			const trafficIndex = result.calls.findIndex((args) => args[1] === 'ingress');
			assert.ok(trafficIndex > 0);
			assert.ok(result.calls[trafficIndex].includes(`${target}=100`));
			assert.equal(
				result.calls.slice(0, trafficIndex).filter((args) => args[2] === 'show').length,
				sequence.length
			);
			assert.match(result.stdout, /attempt=1\/30 revision=/u);
		}
		for (const status of [
			{ running: 'ScaledToZero', health: 'Healthy' },
			{ running: 'Failed', health: 'Healthy' },
			{ running: 'Degraded', health: 'Healthy' },
			{ running: 'Running', health: 'Unhealthy' },
			{ running: 'RunningAtMaxScale', health: 'Unhealthy' },
			{},
			'error',
			'malformed'
		]) {
			const result = await runShell(t, ['-c', script], {
				STATUS_SEQUENCE: JSON.stringify([status])
			});
			assert.equal(result.status, 1, result.stderr);
			assert.ok(result.calls.every((args) => args[1] !== 'ingress'));
			assert.match(result.stdout, /attempt=30\/30/u);
			assert.match(result.stderr, /last_status=/u);
			assert.equal(result.calls.filter((args) => args[2] === 'show').length, 31);
		}
		const stale = await runShell(t, ['-c', script], {
			STATUS_SEQUENCE: JSON.stringify([{ running: 'Processing', health: 'Healthy' }, 'error'])
		});
		assert.match(stale.stderr, /last_status=\{"running":"Processing","health":"Healthy"\}/u);
		for (const traffic of ['old', '', `${target}\nold`]) {
			const result = await runShell(t, ['-c', script], {
				STATUS_SEQUENCE: JSON.stringify([healthy]),
				TRAFFIC_TARGET: traffic
			});
			assert.equal(result.status, 1);
			assert.match(result.stderr, /traffic verification failed/u);
		}
		for (const operation of ['containerapp ingress traffic', 'containerapp revision list']) {
			const result = await runShell(t, ['-c', script], {
				STATUS_SEQUENCE: JSON.stringify([healthy]),
				FAIL_OPERATION: operation
			});
			assert.equal(result.status, 1);
		}
	});
}

test('cleanup runs only after successful release and rollback work', async () => {
	const release = await readFile(new URL('.github/workflows/ci-deploy.yml', root), 'utf8');
	const rollback = await readFile(
		new URL('.github/workflows/rollback-production.yml', root),
		'utf8'
	);
	const manifest = release.slice(release.indexOf('  release-manifest:'));
	assert.match(
		manifest,
		/needs: \[migrate, deploy-api, deploy-contact, deploy-frontends, publish-api-image\]/u
	);
	assert.match(
		manifest,
		/write-release-manifest\.mjs[^\n]*\n\s+bash scripts\/operations\/cleanup-api-revisions\.sh/u
	);
	assert.ok(
		rollback.indexOf('Deactivate unused API revisions') >
			rollback.indexOf('Roll back selected Workers')
	);
	assert.match(rollback, /run: bash scripts\/operations\/cleanup-api-revisions\.sh/u);
});
