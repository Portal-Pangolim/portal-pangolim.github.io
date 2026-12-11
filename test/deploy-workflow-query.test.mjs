import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const script = fileURLToPath(new URL('../tools/check-deploy-run.ps1', import.meta.url));
const sha = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const alternateSha = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const workflow = 'GitHub Pages deploy';
const repository = 'example-org/example-repo';
const pwsh = process.platform === 'win32' ? 'pwsh.exe' : 'pwsh';
const availability = spawnSync(pwsh, ['-NoProfile', '-NonInteractive', '-Command', '$PSVersionTable.PSVersion.ToString()'], {
  encoding: 'utf8',
  timeout: 5000,
});

function withTempFixture(t, value) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pangolim-gh-run-'));
  const tempRoot = path.resolve(os.tmpdir());
  const relativeRoot = path.relative(tempRoot, path.resolve(root));
  assert.ok(relativeRoot.startsWith('pangolim-gh-run-') && !relativeRoot.startsWith('..') && !path.isAbsolute(relativeRoot),
    'fixture temp must be a direct child of OS temp');
  t.after(() => {
    if (!fs.existsSync(root)) return;
    const resolvedRoot = fs.realpathSync(root);
    const relativeResolved = path.relative(tempRoot, resolvedRoot);
    assert.ok(relativeResolved.startsWith('pangolim-gh-run-') && !relativeResolved.startsWith('..') && !path.isAbsolute(relativeResolved),
      'refuse to remove a fixture path redirected outside OS temp');
    fs.rmSync(resolvedRoot, {recursive: true, force: true});
  });
  const fixture = path.join(root, 'fixture.json');
  fs.writeFileSync(fixture, JSON.stringify(value), 'utf8');
  return fixture;
}

function runQuery(t, fixture, {timeoutSeconds = 3, workflowName = workflow} = {}) {
  const args = [
    '-NoProfile', '-NonInteractive', '-File', script,
    '-Repository', repository,
    '-CommitSha', sha,
    '-WorkflowName', workflowName,
    '-Simulation',
    '-SimulationFixturePath', fixture,
    '-GhPath', path.join(os.tmpdir(), 'gh-must-not-run'),
    '-TimeoutSeconds', String(timeoutSeconds),
    '-PollIntervalSeconds', '1',
  ];
  return spawnSync(pwsh, args, {encoding: 'utf8', timeout: 12000, maxBuffer: 1024 * 1024});
}

function runRecord(overrides = {}) {
  return {
    databaseId: 456789,
    workflowName: workflow,
    headSha: sha,
    status: 'completed',
    conclusion: 'success',
    createdAt: '2026-12-11T12:00:00Z',
    url: 'https://github.com/example-org/example-repo/actions/runs/456789',
    ...overrides,
  };
}

function fixture(runs, views = []) {
  return {
    runLists: [{exitCode: 0, stdout: JSON.stringify(runs)}],
    runViews: views.map(view => ({exitCode: 0, stdout: JSON.stringify(view)})),
  };
}

test('deploy query script runs in PowerShell Core', {skip: availability.status !== 0}, () => {
  assert.equal(fs.existsSync(script), true);
});

test('selects the exact workflow and full commit SHA from JSON without invoking gh in simulation', {skip: availability.status !== 0}, t => {
  const source = fs.readFileSync(script, 'utf8');
  assert.match(source, /ConvertFrom-Json/);
  assert.match(source, /Where-Object/);
  assert.doesNotMatch(source, /--jq|gh\s+workflow\s+run|gh\s+pr\s+merge/i);
  assert.doesNotMatch(source, /\.WaitForExit\s*\(\s*\)/);
  assert.match(source, /WaitForExit\(\$cleanupWaitMilliseconds\)/);
  const selected = runRecord({status: 'in_progress', conclusion: null});
  const runs = [
    runRecord({workflowName: 'Quality checks', databaseId: 1}),
    runRecord({headSha: alternateSha, databaseId: 2}),
    selected,
  ];
  const file = withTempFixture(t, fixture(runs, [runRecord()]));
  const result = runQuery(t, file);
  assert.equal(result.status, 0, `${result.stderr}\n${result.stdout}`);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.status, 'completed');
  assert.equal(output.conclusion, 'success');
  assert.equal(output.runId, '456789');
  assert.equal(output.commitSha, sha);
  assert.equal(output.simulated, true);
});

test('matches either workflowName or displayTitle returned by GitHub CLI', {skip: availability.status !== 0}, t => {
  const source = fs.readFileSync(script, 'utf8');
  assert.match(source, /workflowName,displayTitle/);
  const cliRun = runRecord({
    workflowName: 'pages-build-deployment',
    displayTitle: 'pages build and deployment',
    status: 'in_progress',
    conclusion: null,
  });

  for (const identifier of ['pages-build-deployment', 'pages build and deployment']) {
    const file = withTempFixture(t, fixture([cliRun], [runRecord({
      workflowName: 'pages-build-deployment',
      displayTitle: 'pages build and deployment',
    })]));
    const result = runQuery(t, file, {workflowName: identifier});
    assert.equal(result.status, 0, `${identifier}: ${result.stderr}\n${result.stdout}`);
    const output = JSON.parse(result.stdout.trim());
    assert.equal(output.status, 'completed');
    assert.equal(output.runId, '456789');
  }
});

test('reports not found when the SHA or workflow name does not match', {skip: availability.status !== 0}, t => {
  const file = withTempFixture(t, fixture([runRecord({headSha: alternateSha})]));
  const result = runQuery(t, file);
  assert.equal(result.status, 4, `${result.stderr}\n${result.stdout}`);
  assert.equal(JSON.parse(result.stdout.trim()).status, 'not_found');
});

test('explains observed workflowName and displayTitle values when the SHA matches but the name does not', {skip: availability.status !== 0}, t => {
  const file = withTempFixture(t, fixture([
    runRecord({workflowName: 'pages-build-deployment', displayTitle: 'pages build and deployment'}),
  ]));
  const result = runQuery(t, file, {workflowName: 'pages deploy'});
  assert.equal(result.status, 4, `${result.stderr}\n${result.stdout}`);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.status, 'not_found');
  assert.match(output.message, /workflowName='pages-build-deployment'/);
  assert.match(output.message, /displayTitle='pages build and deployment'/);
});

test('repeats the JSON run-list query until the matching workflow run appears', {skip: availability.status !== 0}, t => {
  const pending = runRecord({status: 'in_progress', conclusion: null});
  const file = withTempFixture(t, {
    runLists: [
      {exitCode: 0, stdout: '[]'},
      {exitCode: 0, stdout: '[]'},
      {exitCode: 0, stdout: JSON.stringify([pending])},
    ],
    runViews: [{exitCode: 0, stdout: JSON.stringify(runRecord())}],
  });
  const result = runQuery(t, file, {timeoutSeconds: 8});
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.status, 'completed');
  assert.equal(output.listAttempts, 3);
});

test('reports not found only after polling ends without a matching run', {skip: availability.status !== 0}, t => {
  const file = withTempFixture(t, fixture([]));
  const result = runQuery(t, file, {timeoutSeconds: 3});
  assert.equal(result.status, 4, `${result.stderr}\n${result.stdout}`);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.status, 'not_found');
  assert.equal(output.stage, 'list');
  assert.ok(output.listAttempts > 1, 'the script should repeat list queries until the deadline');
});

test('reports GitHub CLI list failures and preserves the stage', {skip: availability.status !== 0}, t => {
  const file = withTempFixture(t, {runLists: [{exitCode: 13, stdout: ''}], runViews: []});
  const result = runQuery(t, file);
  assert.equal(result.status, 3);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.status, 'gh_error');
  assert.equal(output.stage, 'list');
});

test('reports malformed GitHub JSON without leaking raw output', {skip: availability.status !== 0}, t => {
  const file = withTempFixture(t, {runLists: [{exitCode: 0, stdout: 'TOKEN_SHOULD_NOT_BE_ECHOED'}], runViews: []});
  const result = runQuery(t, file);
  assert.equal(result.status, 3);
  assert.equal(JSON.parse(result.stdout.trim()).status, 'invalid_json');
  assert.equal(result.stdout.includes('TOKEN_SHOULD_NOT_BE_ECHOED'), false);
});

test('reports run view CLI failures and does not infer a successful deployment', {skip: availability.status !== 0}, t => {
  const file = withTempFixture(t, {runLists: [{exitCode: 0, stdout: JSON.stringify([runRecord({status: 'in_progress'})])}], runViews: [{exitCode: 19, stdout: ''}]});
  const result = runQuery(t, file);
  assert.equal(result.status, 3);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.status, 'gh_error');
  assert.equal(output.stage, 'view');
  assert.equal(output.runId, '456789');
});

test('times out while a run remains in progress', {skip: availability.status !== 0}, t => {
  const pending = runRecord({status: 'in_progress', conclusion: null});
  const file = withTempFixture(t, fixture([pending], [pending]));
  const result = runQuery(t, file, {timeoutSeconds: 1});
  assert.equal(result.status, 124, `stderr=${result.stderr}\nstdout=${result.stdout}`);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.status, 'timed_out');
  assert.equal(output.runId, '456789');
});

test('reports simulated process termination failure without waiting indefinitely', {skip: availability.status !== 0}, t => {
  const file = withTempFixture(t, {
    runLists: [{exitCode: 0, stdout: '', timedOut: true, cleanupStatus: 'termination_unconfirmed', processId: 9876}],
    runViews: [],
  });
  const result = runQuery(t, file);
  assert.equal(result.status, 124);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.status, 'timed_out');
  assert.equal(output.cleanupStatus, 'termination_unconfirmed');
  assert.equal(output.processId, 9876);
});

test('fails closed when a run view returns a different commit identity', {skip: availability.status !== 0}, t => {
  const file = withTempFixture(t, fixture([runRecord({status: 'in_progress'})], [runRecord({headSha: alternateSha})]));
  const result = runQuery(t, file);
  assert.equal(result.status, 3);
  assert.equal(JSON.parse(result.stdout.trim()).status, 'identity_mismatch');
});
