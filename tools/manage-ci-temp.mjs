#!/usr/bin/env node

import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PROJECT_ROOT = path.resolve(SCRIPT_DIR, '..');
const MARKER_NAME = '.portal-ci-temp.json';
const MARKER_SCHEMA = 1;
const MARKER_OWNER = 'portal-pangolim/manage-ci-temp';
const MANAGED_NAME = /^portal-(ci|test)-[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/i;
const PROTECTED_NAME = /backup|credential|secret|private[-_]?key|id_rsa|id_ed25519|(?:^|[._-])tokens?(?:[._-]|$)|^\.env(?:[._-]|$)|^\.(?:ssh|aws|gnupg|netrc|npmrc|pypirc)(?:[._-]|$)/i;

function parseArgs(args) {
  const command = args.shift();
  const options = {};

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === '--help' || argument === '-h') {
      options.help = true;
      continue;
    }
    if (argument === '--apply') {
      options.apply = true;
      continue;
    }
    if (!['--kind', '--path', '--project-root'].includes(argument)) {
      throw new Error(`Opção desconhecida: ${argument}`);
    }
    const value = args[index + 1];
    if (!value || value.startsWith('--')) throw new Error(`Informe um valor para ${argument}`);
    if (options[argument.slice(2)] !== undefined) throw new Error(`Opção repetida: ${argument}`);
    const optionName = argument.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    options[optionName] = value;
    index += 1;
  }

  return { command, options };
}

function helpText() {
  return [
    'Gerenciamento seguro de diretórios temporários do Portal Pangolim.',
    '',
    'Uso:',
    '  node tools/manage-ci-temp.mjs init [--kind ci|test] [--path .tmp/portal-ci-NOME]',
    '  node tools/manage-ci-temp.mjs list',
    '  node tools/manage-ci-temp.mjs preview',
    '  node tools/manage-ci-temp.mjs verify --path .tmp/portal-ci-NOME',
    '  node tools/manage-ci-temp.mjs clean [--path .tmp/portal-ci-NOME] [--apply]',
    '',
    'init cria um diretório novo e exclusivo dentro de .tmp. PORTAL_TEMP_ROOT pode',
    'fornecer o caminho exato para init. clean é somente simulação por padrão; a',
    'remoção exige --path e --apply. list, preview e clean sem --path nunca removem.',
    'verify confirma apenas a propriedade do diretório; clean inspeciona a árvore inteira.',
    'Todos os caminhos devem pertencer diretamente ao .tmp do repositório Git.'
  ].join('\n');
}

function pathKey(value) {
  const normalized = path.resolve(value);
  return process.platform === 'win32' ? normalized.toLowerCase() : normalized;
}

function samePath(left, right) {
  return pathKey(left) === pathKey(right);
}

function isLinkOrReparsePoint(stats) {
  // Node reports symbolic links and Windows directory junctions as symbolic links.
  return stats.isSymbolicLink();
}

function lstatOrNull(target) {
  try {
    return lstatSync(target);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  }
}

function resolveProjectRoot(projectRootOption) {
  const requested = path.resolve(projectRootOption || DEFAULT_PROJECT_ROOT);
  const requestedStats = lstatOrNull(requested);
  if (!requestedStats || !requestedStats.isDirectory() || isLinkOrReparsePoint(requestedStats)) {
    throw new Error('A raiz do projeto precisa ser um diretório existente, sem link simbólico ou junction.');
  }
  const canonicalRequested = realpathSync.native(requested);
  const gitRootResult = spawnSync('git', ['-C', canonicalRequested, 'rev-parse', '--show-toplevel'], {
    encoding: 'utf8',
    windowsHide: true
  });
  if (gitRootResult.error || gitRootResult.status !== 0) {
    throw new Error('Não foi possível confirmar a raiz Git do projeto; limpeza recusada.');
  }
  const reportedGitRoot = gitRootResult.stdout.trim();
  const gitRoot = realpathSync.native(path.resolve(canonicalRequested, reportedGitRoot));
  if (!samePath(canonicalRequested, gitRoot)) {
    throw new Error('--project-root precisa apontar para a raiz do checkout Git.');
  }
  return gitRoot;
}

function ensureTempRoot(projectRoot, createIfMissing = false) {
  const requested = path.join(projectRoot, '.tmp');
  let stats = lstatOrNull(requested);
  if (!stats && createIfMissing) {
    mkdirSync(requested, { recursive: false });
    stats = lstatSync(requested);
  }
  if (!stats) return null;
  if (!stats.isDirectory() || isLinkOrReparsePoint(stats)) {
    throw new Error('A raiz .tmp não é um diretório comum; nenhuma operação foi realizada.');
  }
  const canonical = realpathSync.native(requested);
  if (!samePath(path.dirname(canonical), projectRoot) || path.basename(canonical).toLowerCase() !== '.tmp') {
    throw new Error('A raiz .tmp não resolve para um filho direto do checkout; operação recusada.');
  }
  return canonical;
}

function validateManagedName(name, expectedKind) {
  const match = MANAGED_NAME.exec(name);
  if (!match) throw new Error('O nome deve começar com portal-ci- ou portal-test- e conter apenas caracteres seguros.');
  if (PROTECTED_NAME.test(name)) throw new Error('O nome corresponde a um padrão protegido de backup ou credencial.');
  if (expectedKind && match[1].toLowerCase() !== expectedKind) {
    throw new Error(`O prefixo portal-${match[1]}- não corresponde ao tipo solicitado portal-${expectedKind}-.`);
  }
  return match[1].toLowerCase();
}

function rejectTraversal(rawPath) {
  const segments = rawPath.split(/[\\/]+/);
  if (segments.includes('..')) throw new Error('Caminhos com segmentos .. são recusados.');
}

function resolveManagedChild(rawPath, projectRoot, tempRoot) {
  rejectTraversal(rawPath);
  const isBareName = !path.isAbsolute(rawPath) && !rawPath.includes('/') && !rawPath.includes('\\');
  const candidate = path.resolve(isBareName ? tempRoot : projectRoot, rawPath);
  if (!samePath(path.dirname(candidate), tempRoot)) {
    throw new Error('O diretório solicitado precisa ser um filho direto da raiz .tmp canônica.');
  }
  const name = path.basename(candidate);
  validateManagedName(name);
  return { candidate, name };
}

function readGitTrackedPaths(projectRoot) {
  const result = spawnSync('git', ['-C', projectRoot, 'ls-files', '--cached', '-z'], {
    encoding: 'buffer',
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true
  });
  if (result.error || result.status !== 0) {
    throw new Error('Não foi possível consultar os arquivos rastreados pelo Git; limpeza recusada.');
  }
  return new Set(result.stdout.toString('utf8').split('\0').filter(Boolean));
}

function hasTrackedContent(candidate, projectRoot, trackedPaths) {
  const relative = path.relative(projectRoot, candidate).split(path.sep).join('/').replace(/\/$/, '');
  const prefix = `${relative}/`;
  for (const trackedPath of trackedPaths) {
    if (trackedPath === relative || trackedPath.startsWith(prefix)) return trackedPath;
  }
  return null;
}

function inspectTree(candidate, tempRoot) {
  const pending = [{ target: candidate, expectedParent: tempRoot }];
  let visited = 0;

  while (pending.length > 0) {
    const current = pending.pop();
    const stats = lstatOrNull(current.target);
    if (!stats) return `O caminho desapareceu durante a inspeção: ${current.target}`;
    if (isLinkOrReparsePoint(stats)) return `Link simbólico ou junction recusado: ${current.target}`;
    if (PROTECTED_NAME.test(path.basename(current.target))) return `Nome protegido de backup ou credencial: ${current.target}`;
    if (path.basename(current.target).toLowerCase() === '.git') return `Conteúdo Git/worktree protegido: ${current.target}`;

    let canonical;
    try {
      canonical = realpathSync.native(current.target);
    } catch {
      return `Não foi possível canonicalizar: ${current.target}`;
    }
    if (!samePath(path.dirname(canonical), current.expectedParent)) {
      return `O caminho resolve fora do pai esperado: ${current.target}`;
    }

    visited += 1;
    if (visited > 100_000) return 'Limite de inspeção atingido; limpeza recusada.';
    if (!stats.isDirectory()) continue;

    let entries;
    try {
      entries = readdirSync(current.target, { withFileTypes: true });
    } catch {
      return `Não foi possível inspecionar o diretório: ${current.target}`;
    }
    for (const entry of entries) {
      pending.push({ target: path.join(current.target, entry.name), expectedParent: canonical });
    }
  }
  return null;
}

function validMarker(candidate, name, stats) {
  const markerPath = path.join(candidate, MARKER_NAME);
  const markerStats = lstatOrNull(markerPath);
  if (!markerStats || !markerStats.isFile() || isLinkOrReparsePoint(markerStats)) {
    return { marker: null, reason: 'Marcador do gerenciador ausente ou inválido.' };
  }
  let marker;
  try {
    marker = JSON.parse(readFileSync(markerPath, 'utf8'));
  } catch {
    return { marker: null, reason: 'Marcador do gerenciador não contém JSON válido.' };
  }
  const nameKind = MANAGED_NAME.exec(name)?.[1]?.toLowerCase();
  const valid = marker.schemaVersion === MARKER_SCHEMA
    && marker.managedBy === MARKER_OWNER
    && marker.disposable === true
    && marker.artifactName === name
    && marker.kind === nameKind
    && typeof marker.nonce === 'string'
    && /^[0-9a-f-]{36}$/i.test(marker.nonce)
    && typeof marker.createdAt === 'string'
    && Number.isFinite(Date.parse(marker.createdAt))
    && stats.isDirectory();
  return valid
    ? { marker, reason: null }
    : { marker: null, reason: 'Marcador não corresponde ao formato e ao nome criados pelo gerenciador.' };
}

function inspectCandidate(candidate, name, projectRoot, tempRoot, trackedPaths) {
  let stats = lstatOrNull(candidate);
  if (!stats) return { name, path: toRepoRelative(candidate, projectRoot), eligible: false, reason: 'Diretório inexistente.' };
  if (isLinkOrReparsePoint(stats)) return { name, path: toRepoRelative(candidate, projectRoot), eligible: false, reason: 'Diretório é link simbólico ou junction.' };
  if (!stats.isDirectory()) return { name, path: toRepoRelative(candidate, projectRoot), eligible: false, reason: 'O artefato não é um diretório.' };
  try {
    const canonical = realpathSync.native(candidate);
    if (!samePath(path.dirname(canonical), tempRoot)) {
      return { name, path: toRepoRelative(candidate, projectRoot), eligible: false, reason: 'O diretório resolve fora de .tmp.' };
    }
  } catch {
    return { name, path: toRepoRelative(candidate, projectRoot), eligible: false, reason: 'Não foi possível canonicalizar o diretório.' };
  }
  try {
    validateManagedName(name);
  } catch (error) {
    return { name, path: toRepoRelative(candidate, projectRoot), eligible: false, reason: error.message };
  }

  const { marker, reason: markerReason } = validMarker(candidate, name, stats);
  if (!marker) return { name, path: toRepoRelative(candidate, projectRoot), eligible: false, reason: markerReason };

  const treeReason = inspectTree(candidate, tempRoot);
  if (treeReason) return { name, path: toRepoRelative(candidate, projectRoot), eligible: false, reason: treeReason };

  const tracked = hasTrackedContent(candidate, projectRoot, trackedPaths);
  if (tracked) return { name, path: toRepoRelative(candidate, projectRoot), eligible: false, reason: `Conteúdo rastreado pelo Git: ${tracked}` };

  return {
    name,
    path: toRepoRelative(candidate, projectRoot),
    eligible: true,
    reason: null,
    kind: marker.kind,
    createdAt: marker.createdAt
  };
}

function toRepoRelative(target, projectRoot) {
  return path.relative(projectRoot, target).split(path.sep).join('/');
}

function listArtifacts(projectRoot, tempRoot, trackedPaths) {
  if (!tempRoot) return [];
  const entries = readdirSync(tempRoot, { withFileTypes: true })
    .filter(entry => /^portal-(?:ci|test)-/i.test(entry.name))
    .map(entry => inspectCandidate(path.join(tempRoot, entry.name), entry.name, projectRoot, tempRoot, trackedPaths));
  return entries.sort((left, right) => left.name.localeCompare(right.name));
}

function initialize(options, projectRoot) {
  const tempRoot = ensureTempRoot(projectRoot, true);
  const requestedPath = options.path || process.env.PORTAL_TEMP_ROOT;
  const expectedKind = options.kind;
  if (expectedKind && !['ci', 'test'].includes(expectedKind)) throw new Error('--kind aceita somente ci ou test.');

  let candidate;
  let name;
  let kind;
  if (requestedPath) {
    ({ candidate, name } = resolveManagedChild(requestedPath, projectRoot, tempRoot));
    kind = validateManagedName(name, expectedKind);
  } else {
    kind = expectedKind || 'ci';
    if (!['ci', 'test'].includes(kind)) throw new Error('--kind aceita somente ci ou test.');
    name = `portal-${kind}-${randomUUID()}`;
    candidate = path.join(tempRoot, name);
  }

  if (lstatOrNull(candidate)) throw new Error(`O destino já existe; nada foi sobrescrito: ${toRepoRelative(candidate, projectRoot)}`);

  mkdirSync(candidate, { recursive: false, mode: 0o700 });
  const marker = {
    schemaVersion: MARKER_SCHEMA,
    managedBy: MARKER_OWNER,
    disposable: true,
    artifactName: name,
    kind,
    createdAt: new Date().toISOString(),
    nonce: randomUUID()
  };
  try {
    writeFileSync(path.join(candidate, MARKER_NAME), `${JSON.stringify(marker, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  } catch (error) {
    // The CLI removes only its just-created empty directory if marker creation fails.
    try { rmSync(candidate, { recursive: false, force: false }); } catch { /* Record the original failure. */ }
    throw new Error(`Não foi possível gravar o marcador; a pasta criada pode precisar de inspeção manual: ${error.message}`);
  }

  return { command: 'init', created: true, kind, path: toRepoRelative(candidate, projectRoot), marker: MARKER_NAME };
}

function listCommand(command, projectRoot, tempRoot, trackedPaths) {
  return { command, mode: 'preview', artifacts: listArtifacts(projectRoot, tempRoot, trackedPaths) };
}

function cleanCommand(options, projectRoot, tempRoot, trackedPaths) {
  if (!options.path) {
    if (options.apply) throw new Error('`clean --apply` exige `--path`; sem alvo explícito, nenhum diretório é removido.');
    return {
      command: 'clean',
      mode: 'dry-run',
      removed: [],
      artifacts: listArtifacts(projectRoot, tempRoot, trackedPaths),
      message: 'Prévia global; nenhum diretório foi removido. Informe --path para selecionar um único artefato.'
    };
  }

  const { candidate, name } = resolveManagedChild(options.path, projectRoot, tempRoot);
  const artifact = inspectCandidate(candidate, name, projectRoot, tempRoot, trackedPaths);
  if (!artifact.eligible) {
    return { command: 'clean', mode: options.apply ? 'apply' : 'dry-run', removed: [], blocked: [artifact] };
  }
  if (!options.apply) {
    return { command: 'clean', mode: 'dry-run', removed: [], wouldRemove: [artifact] };
  }

  // Recheck immediately before deletion. Node's recursive rm removes links themselves,
  // not their targets; preflight refuses any link/junction already in the tree.
  const latest = inspectCandidate(candidate, name, projectRoot, tempRoot, trackedPaths);
  if (!latest.eligible) {
    return { command: 'clean', mode: 'apply', removed: [], blocked: [latest] };
  }
  rmSync(candidate, { recursive: true, force: false, maxRetries: 3, retryDelay: 100 });
  return { command: 'clean', mode: 'apply', removed: [artifact.path], blocked: [] };
}

function verifyCommand(options, projectRoot, tempRoot, trackedPaths) {
  if (!options.path) throw new Error('`verify` exige --path para confirmar um único diretório.');
  const { candidate, name } = resolveManagedChild(options.path, projectRoot, tempRoot);
  const relativePath = toRepoRelative(candidate, projectRoot);
  const stats = lstatOrNull(candidate);
  if (!stats || !stats.isDirectory() || isLinkOrReparsePoint(stats)) {
    return { command: 'verify', verified: false, blocked: [{ name, path: relativePath, eligible: false, reason: 'Diretório ausente, não comum ou é link simbólico/junction.' }] };
  }
  let canonical;
  try {
    canonical = realpathSync.native(candidate);
  } catch {
    return { command: 'verify', verified: false, blocked: [{ name, path: relativePath, eligible: false, reason: 'Não foi possível canonicalizar o diretório.' }] };
  }
  if (!samePath(path.dirname(canonical), tempRoot)) {
    return { command: 'verify', verified: false, blocked: [{ name, path: relativePath, eligible: false, reason: 'O diretório resolve fora de .tmp.' }] };
  }

  const { marker, reason } = validMarker(candidate, name, stats);
  if (!marker) {
    return { command: 'verify', verified: false, blocked: [{ name, path: relativePath, eligible: false, reason }] };
  }
  const tracked = hasTrackedContent(candidate, projectRoot, trackedPaths);
  if (tracked) {
    return { command: 'verify', verified: false, blocked: [{ name, path: relativePath, eligible: false, reason: `Conteúdo rastreado pelo Git: ${tracked}` }] };
  }
  return {
    command: 'verify',
    verified: true,
    artifact: { name, path: relativePath, eligible: true, kind: marker.kind, createdAt: marker.createdAt }
  };
}

function emit(result) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  if (result.blocked?.length) process.exitCode = 2;
}

function main() {
  const { command, options } = parseArgs(process.argv.slice(2));
  if (options.help || command === 'help' || !command) {
    process.stdout.write(`${helpText()}\n`);
    return;
  }
  if (!['init', 'list', 'preview', 'verify', 'clean'].includes(command)) throw new Error(`Comando desconhecido: ${command}`);
  if (options.apply && command !== 'clean') throw new Error('--apply só pode ser usado com clean.');
  if (options.kind && command !== 'init') throw new Error('--kind só pode ser usado com init.');
  if (options.path && !['init', 'verify', 'clean'].includes(command)) throw new Error('--path só pode ser usado com init, verify ou clean.');
  if (command === 'verify' && !options.path) throw new Error('verify exige --path.');

  const projectRoot = resolveProjectRoot(options.projectRoot);
  if (command === 'init') {
    emit(initialize(options, projectRoot));
    return;
  }

  const tempRoot = ensureTempRoot(projectRoot, false);
  const trackedPaths = readGitTrackedPaths(projectRoot);
  if (command === 'clean') {
    emit(cleanCommand(options, projectRoot, tempRoot, trackedPaths));
    return;
  }
  if (command === 'verify') {
    emit(verifyCommand(options, projectRoot, tempRoot, trackedPaths));
    return;
  }
  emit(listCommand(command, projectRoot, tempRoot, trackedPaths));
}

try {
  main();
} catch (error) {
  process.stderr.write(`manage-ci-temp: ${error.message}\n`);
  process.exitCode = 1;
}
