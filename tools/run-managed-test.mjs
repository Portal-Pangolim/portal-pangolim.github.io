import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import process from 'node:process';

const mode = process.argv[2];
const extraArgs = process.argv.slice(3);
if (!['unit', 'browser'].includes(mode)) {
  console.error('Usage: node tools/run-managed-test.mjs <unit|browser> [test arguments]');
  process.exit(2);
}

const manager = path.join('tools', 'manage-ci-temp.mjs');
const callerRoot = process.env.PORTAL_TEMP_ROOT;
const ownsTempRoot = !callerRoot;
const tempRoot = callerRoot || path.posix.join('.tmp', `portal-test-${randomUUID()}`);
const env = { ...process.env, PORTAL_TEMP_ROOT: tempRoot };

if (ownsTempRoot) {
  const initialized = spawnSync(process.execPath, [manager, 'init'], {
    cwd: process.cwd(), env, stdio: 'inherit', windowsHide: true,
  });
  if (initialized.error || initialized.status !== 0) {
    console.error('Could not initialize an isolated, managed test directory.');
    process.exit(initialized.status ?? 1);
  }
} else {
  const inspected = spawnSync(process.execPath, [manager, 'verify', '--path', tempRoot], {
    cwd: process.cwd(), env, encoding: 'utf8', windowsHide: true,
  });
  let verified = false;
  try { verified = JSON.parse(inspected.stdout).verified === true; } catch { /* Report the manager's diagnostic below. */ }
  if (inspected.error || inspected.status !== 0 || !verified) {
    if (inspected.stderr) process.stderr.write(inspected.stderr);
    else if (inspected.stdout) process.stderr.write(inspected.stdout);
    else console.error('PORTAL_TEMP_ROOT must be an existing, marked disposable directory managed by the project.');
    process.exit(inspected.status ?? 1);
  }
}

let command;
if (mode === 'unit') {
  command = [process.execPath, '--test', '--test-concurrency=1', ...extraArgs, 'test/*.test.mjs'];
} else {
  const requestedSite = extraArgs.includes('--site-dir') || env.SITE_DIR;
  if (!requestedSite) {
    const baseurlIndex = extraArgs.indexOf('--baseurl');
    const baseurl = baseurlIndex >= 0 ? extraArgs[baseurlIndex + 1] : env.TEST_BASEURL || '';
    const siteName = baseurl ? 'validation-baseurl-site' : 'validation-site';
    const siteDir = path.join(tempRoot, siteName);
    const buildArgs = ['tools/validate.rb', '--write', siteDir];
    if (baseurl) buildArgs.push('--baseurl', baseurl);
    const build = spawnSync('ruby', buildArgs, {
      cwd: process.cwd(), env, stdio: 'inherit', windowsHide: true,
    });
    if (build.error || build.status !== 0) {
      console.error('Browser tests require a valid site build; the build failed.');
      if (ownsTempRoot) console.error(`Evidence retained at ${tempRoot}`);
      process.exit(build.status ?? 1);
    }
    env.SITE_DIR = siteDir;
  }
  command = [process.execPath, 'tools/browser-test.mjs', ...extraArgs];
}

const result = spawnSync(command[0], command.slice(1), {
  cwd: process.cwd(), env, stdio: 'inherit', windowsHide: true,
});
let exitCode = result.error ? 1 : (result.status ?? 1);

if (ownsTempRoot && exitCode === 0) {
  const cleanup = spawnSync(process.execPath, [manager, 'clean', '--path', tempRoot, '--apply'], {
    cwd: process.cwd(), env, stdio: 'inherit', windowsHide: true,
  });
  if (cleanup.error || cleanup.status !== 0) {
    console.warn(`Tests passed, but cleanup failed; temporary evidence remains at ${tempRoot}`);
  }
} else if (ownsTempRoot) {
  console.error(`Tests failed; temporary evidence retained at ${tempRoot}`);
}

process.exitCode = exitCode;
