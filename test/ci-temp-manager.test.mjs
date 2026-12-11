import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const manager = fileURLToPath(new URL('../tools/manage-ci-temp.mjs', import.meta.url));

function makeRepo(t) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'portal-ci-manager-test-'));
  mkdirSync(path.join(root, '.tmp'));
  execFileSync('git', ['init', '--quiet'], { cwd: root, stdio: 'ignore' });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

function invoke(root, args, extraEnv = {}) {
  const result = spawnSync(process.execPath, [manager, ...args, '--project-root', root], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, PORTAL_TEMP_ROOT: '', ...extraEnv },
    windowsHide: true,
    timeout: 15000
  });
  return {
    ...result,
    json: result.stdout ? JSON.parse(result.stdout) : null
  };
}

function createManagedRoot(root, kind = 'test') {
  const name = `portal-${kind}-${randomUUID()}`;
  const result = invoke(root, ['init'], { PORTAL_TEMP_ROOT: `.tmp/${name}` });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.json.path, `.tmp/${name}`);
  return { name, absolute: path.join(root, '.tmp', name) };
}

test('init cria exatamente um destino novo sob .tmp e escreve o marcador do gerenciador', t => {
  const root = makeRepo(t);
  const name = `portal-test-${randomUUID()}`;
  const result = invoke(root, ['init'], { PORTAL_TEMP_ROOT: `.tmp/${name}` });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.json.path, `.tmp/${name}`);
  assert.equal(result.json.created, true);
  const markerPath = path.join(root, '.tmp', name, '.portal-ci-temp.json');
  const marker = JSON.parse(readFileSync(markerPath, 'utf8'));
  assert.equal(marker.managedBy, 'portal-pangolim/manage-ci-temp');
  assert.equal(marker.artifactName, name);
  assert.equal(marker.kind, 'test');
  assert.equal(marker.disposable, true);

  const repeated = invoke(root, ['init'], { PORTAL_TEMP_ROOT: `.tmp/${name}` });
  assert.notEqual(repeated.status, 0);
  assert.equal(existsSync(markerPath), true);
});

test('list e clean sem --path são somente prévias e nunca removem', t => {
  const root = makeRepo(t);
  const artifact = createManagedRoot(root);
  writeFileSync(path.join(artifact.absolute, 'output.log'), 'kept for preview');

  const listed = invoke(root, ['list']);
  assert.equal(listed.status, 0, listed.stderr);
  assert.equal(listed.json.artifacts.length, 1);
  assert.equal(listed.json.artifacts[0].eligible, true);

  const preview = invoke(root, ['clean']);
  assert.equal(preview.status, 0, preview.stderr);
  assert.equal(preview.json.mode, 'dry-run');
  assert.deepEqual(preview.json.removed, []);
  assert.equal(existsSync(path.join(artifact.absolute, 'output.log')), true);

  const noTargetApply = invoke(root, ['clean', '--apply']);
  assert.notEqual(noTargetApply.status, 0);
  assert.equal(existsSync(artifact.absolute), true);
});

test('dry-run não remove e --apply remove somente o caminho selecionado', t => {
  const root = makeRepo(t);
  const selected = createManagedRoot(root);
  const other = createManagedRoot(root, 'ci');
  writeFileSync(path.join(selected.absolute, 'artifact.bin'), 'selected');
  writeFileSync(path.join(other.absolute, 'artifact.bin'), 'other');

  const preview = invoke(root, ['clean', '--path', `.tmp/${selected.name}`]);
  assert.equal(preview.status, 0, preview.stderr);
  assert.equal(preview.json.mode, 'dry-run');
  assert.equal(preview.json.wouldRemove[0].path, `.tmp/${selected.name}`);
  assert.equal(existsSync(selected.absolute), true);

  const applied = invoke(root, ['clean', '--path', `.tmp/${selected.name}`, '--apply']);
  assert.equal(applied.status, 0, applied.stderr);
  assert.deepEqual(applied.json.removed, [`.tmp/${selected.name}`]);
  assert.equal(existsSync(selected.absolute), false);
  assert.equal(existsSync(other.absolute), true);
});

test('path traversal e destino fora de .tmp são recusados sem remover dados', t => {
  const root = makeRepo(t);
  const artifact = createManagedRoot(root);
  const traversal = invoke(root, ['clean', '--path', `.tmp/${artifact.name}/../${artifact.name}`, '--apply']);
  assert.notEqual(traversal.status, 0);
  assert.match(traversal.stderr, /segmentos \.\./);
  assert.equal(existsSync(artifact.absolute), true);

  const outside = path.join(root, 'outside');
  mkdirSync(outside);
  const escaped = invoke(root, ['clean', '--path', `../${path.basename(outside)}`, '--apply']);
  assert.notEqual(escaped.status, 0);
  assert.equal(existsSync(outside), true);
});

test('destinos não marcados, com backup, credencial ou conteúdo Git são protegidos', t => {
  const root = makeRepo(t);
  const unmarkedName = `portal-ci-${randomUUID()}`;
  const unmarked = path.join(root, '.tmp', unmarkedName);
  mkdirSync(unmarked);
  const noMarker = invoke(root, ['clean', '--path', `.tmp/${unmarkedName}`, '--apply']);
  assert.equal(noMarker.status, 2);
  assert.equal(existsSync(unmarked), true);

  const backupArtifact = createManagedRoot(root);
  writeFileSync(path.join(backupArtifact.absolute, 'backup-credentials.txt'), 'do not delete');
  const protectedName = invoke(root, ['clean', '--path', `.tmp/${backupArtifact.name}`, '--apply']);
  assert.equal(protectedName.status, 2);
  assert.equal(existsSync(path.join(backupArtifact.absolute, 'backup-credentials.txt')), true);

  const tokenArtifact = createManagedRoot(root, 'ci');
  const tokenFile = path.join(tokenArtifact.absolute, 'api-token.json');
  writeFileSync(tokenFile, '{"token":"do not delete"}');
  const protectedToken = invoke(root, ['clean', '--path', `.tmp/${tokenArtifact.name}`, '--apply']);
  assert.equal(protectedToken.status, 2);
  assert.match(protectedToken.json.blocked[0].reason, /Nome protegido de backup ou credencial/);
  assert.equal(existsSync(tokenFile), true);

  const trackedArtifact = createManagedRoot(root);
  const trackedFile = path.join(trackedArtifact.absolute, 'tracked.txt');
  writeFileSync(trackedFile, 'tracked fixture');
  execFileSync('git', ['add', '--', `.tmp/${trackedArtifact.name}/tracked.txt`], { cwd: root, stdio: 'ignore' });
  const tracked = invoke(root, ['clean', '--path', `.tmp/${trackedArtifact.name}`, '--apply']);
  assert.equal(tracked.status, 2);
  assert.match(tracked.json.blocked[0].reason, /rastreado pelo Git/);
  assert.equal(existsSync(trackedFile), true);
});

test('conteúdo .git/worktrees torna o artefato inelegível', t => {
  const root = makeRepo(t);
  const artifact = createManagedRoot(root, 'ci');
  const protectedGitData = path.join(artifact.absolute, '.git', 'worktrees');
  mkdirSync(protectedGitData, { recursive: true });
  writeFileSync(path.join(protectedGitData, 'worktree'), 'protected');

  const result = invoke(root, ['clean', '--path', `.tmp/${artifact.name}`, '--apply']);
  assert.equal(result.status, 2);
  assert.match(result.json.blocked[0].reason, /Git\/worktree/);
  assert.equal(existsSync(path.join(protectedGitData, 'worktree')), true);
});

test('configurações locais de credenciais são protegidas mesmo sem nomes de segredo', t => {
  const root = makeRepo(t);
  const artifact = createManagedRoot(root);
  const credentialDirectory = path.join(artifact.absolute, '.ssh');
  mkdirSync(credentialDirectory);
  writeFileSync(path.join(credentialDirectory, 'config'), 'Host example.invalid');

  const result = invoke(root, ['clean', '--path', `.tmp/${artifact.name}`, '--apply']);
  assert.equal(result.status, 2);
  assert.match(result.json.blocked[0].reason, /Nome protegido de backup ou credencial/);
  assert.equal(existsSync(path.join(credentialDirectory, 'config')), true);
});

test('verify confirma propriedade sem inspecionar ou remover links temporários aninhados', t => {
  const root = makeRepo(t);
  const artifact = createManagedRoot(root, 'ci');
  const outside = path.join(root, 'outside-verify');
  mkdirSync(outside);
  const link = path.join(artifact.absolute, 'generated-profile-link');
  try {
    symlinkSync(outside, link, process.platform === 'win32' ? 'junction' : 'dir');
  } catch (error) {
    if (['EPERM', 'EACCES', 'ENOTSUP', 'UNKNOWN', 'EINVAL'].includes(error.code)) {
      t.skip(`O host não permite criar symlink/junction neste contexto (${error.code}).`);
      return;
    }
    throw error;
  }

  const verified = invoke(root, ['verify', '--path', `.tmp/${artifact.name}`]);
  assert.equal(verified.status, 0, verified.stderr);
  assert.equal(verified.json.verified, true);
  assert.equal(existsSync(link), true);

  const clean = invoke(root, ['clean', '--path', `.tmp/${artifact.name}`, '--apply']);
  assert.equal(clean.status, 2);
  assert.equal(existsSync(link), true);
  assert.equal(existsSync(outside), true);
});

test('link simbólico ou junction é recusado quando o host permite criá-lo', t => {
  const root = makeRepo(t);
  const artifact = createManagedRoot(root);
  const outside = path.join(root, 'outside-target');
  mkdirSync(outside);
  const outsideFile = path.join(outside, 'keep.txt');
  writeFileSync(outsideFile, 'outside');
  const link = path.join(artifact.absolute, 'external-link');

  try {
    symlinkSync(outside, link, process.platform === 'win32' ? 'junction' : 'dir');
  } catch (error) {
    if (['EPERM', 'EACCES', 'ENOTSUP', 'UNKNOWN', 'EINVAL'].includes(error.code)) {
      t.skip(`O host não permite criar symlink/junction neste contexto (${error.code}).`);
      return;
    }
    throw error;
  }

  const result = invoke(root, ['clean', '--path', `.tmp/${artifact.name}`, '--apply']);
  assert.equal(result.status, 2);
  assert.match(result.json.blocked[0].reason, /link simbólico ou junction/i);
  assert.equal(existsSync(link), true);
  assert.equal(existsSync(outsideFile), true);
});

test('.tmp como link/junction é recusado antes de listar ou limpar', t => {
  const root = makeRepo(t);
  rmSync(path.join(root, '.tmp'), { recursive: true });
  const outside = path.join(root, 'outside-temp');
  mkdirSync(outside);
  try {
    symlinkSync(outside, path.join(root, '.tmp'), process.platform === 'win32' ? 'junction' : 'dir');
  } catch (error) {
    if (['EPERM', 'EACCES', 'ENOTSUP', 'UNKNOWN', 'EINVAL'].includes(error.code)) {
      t.skip(`O host não permite criar symlink/junction neste contexto (${error.code}).`);
      return;
    }
    throw error;
  }
  const result = invoke(root, ['list']);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /raiz \.tmp não é um diretório comum/);
  assert.equal(existsSync(outside), true);
});
