// Instala a esteira em outro repositório, sem sobrescrever o que já existe lá.
import { execFileSync } from 'node:child_process';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

const SOURCES = ['ai-squad', '.claude/README.md', '.claude/agents', '.codex', '.opencode', 'AGENTS.md', '.worktreeinclude'];
const RUNTIME = 'ai-squad/runtime.json';
const CLAUDE_MD = '# CLAUDE.md\n\n@AGENTS.md\n\n## Claude Code\n\n- Inicie a esteira com `claude --agent coordinator`.\n';

/** Troca {{NOME}} pelos valores informados; o que não tem valor continua pendente. */
export function fillPlaceholders(node, values) {
  if (Array.isArray(node)) {
    return node.flatMap((item) => {
      const list = typeof item === 'string' ? values[item.match(/^\{\{(\w+)\}\}$/)?.[1]] : undefined;
      return Array.isArray(list) ? list : [fillPlaceholders(item, values)];
    });
  }
  if (node !== null && typeof node === 'object') {
    return Object.fromEntries(Object.entries(node).map(([key, child]) => [key, fillPlaceholders(child, values)]));
  }
  if (typeof node !== 'string') return node;
  return node.replace(/\{\{(\w+)\}\}/g, (original, name) => values[name] ?? original);
}

function git(root, ...args) {
  try {
    const options = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    return execFileSync('git', ['-C', root, ...args], options).trim();
  } catch {
    return null;
  }
}

/** Valores que o próprio repositório de destino informa. */
export function detectValues(target) {
  const name = basename(target);
  const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const detected = { PROJECT_NAME: name, PROJECT_SLUG: slug.replace(/^-|-$/g, '') };
  // A URL do remote pode carregar token (https://usuario:token@host); ele nunca vai para o arquivo.
  const remote = git(target, 'remote', 'get-url', 'origin')?.replace(/^(https?:\/\/)[^/@]*@/, '$1');
  if (remote) detected.REPO_URL = remote;
  const head = git(target, 'symbolic-ref', '--short', 'refs/remotes/origin/HEAD');
  if (head) detected.BASE_BRANCH = head.replace(/^origin\//, '');
  return detected;
}

export function loadConfig(file, runtimeText) {
  const config = JSON.parse(readFileSync(file, 'utf8'));
  const known = new Set([...runtimeText.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]));
  const unknown = Object.keys(config).filter((key) => !known.has(key));
  if (unknown.length > 0) throw new Error(`chave(s) desconhecida(s) em ${file}: ${unknown.join(', ')}`);
  return Object.fromEntries(Object.entries(config).filter(([, value]) => value !== null));
}

function filesUnder(source, path) {
  if (!existsSync(join(source, path))) return [];
  try {
    return readdirSync(join(source, path)).flatMap((name) => filesUnder(source, `${path}/${name}`));
  } catch (cause) {
    if (cause.code === 'ENOTDIR' || cause.code === 'ENOENT') return [path];
    throw cause;
  }
}

function ignoreRuntimeFolder(target) {
  const file = join(target, '.gitignore');
  const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
  if (/^\.agent-runtime\/?\s*$/m.test(text)) return;
  appendFileSync(file, `${text && !text.endsWith('\n') ? '\n' : ''}.agent-runtime/\n`);
}

function orcaYaml(install) {
  const setup = install && install !== 'n/a' ? `scripts:\n  setup: ${JSON.stringify(install)}\n` : '';
  return `# Guia: ai-squad/guides/orca.md\n${setup}defaultTabs:\n  - title: Agente\n  - title: Git\n    command: git status --short --branch\n`;
}

/** Devolve { created, kept }: caminhos escritos e caminhos preservados no destino. */
export function installSquad(source, target, configFile) {
  if (!existsSync(join(target, '.git'))) throw new Error(`${target} não é a raiz de um repositório Git`);
  const runtimeText = readFileSync(join(source, RUNTIME), 'utf8');
  const values = { ...detectValues(target), ...(configFile ? loadConfig(configFile, runtimeText) : {}) };

  const generated = new Map([
    [RUNTIME, `${JSON.stringify(fillPlaceholders(JSON.parse(runtimeText), values), null, 2)}\n`],
    ['AGENTS.md', readFileSync(join(source, 'AGENTS.md'), 'utf8').replace(/^(# AGENTS\.md — ).*/, (_, title) => title + values.PROJECT_NAME)],
    ['CLAUDE.md', CLAUDE_MD],
    ['orca.yaml', orcaYaml(values.INSTALL_COMMAND)],
  ]);
  const paths = new Set([...SOURCES.flatMap((path) => filesUnder(source, path)), ...generated.keys()]);

  const result = { created: [], kept: [] };
  for (const path of paths) {
    const destination = join(target, path);
    if (existsSync(destination)) {
      result.kept.push(path);
      continue;
    }
    mkdirSync(dirname(destination), { recursive: true });
    if (generated.has(path)) writeFileSync(destination, generated.get(path));
    else copyFileSync(join(source, path), destination);
    result.created.push(path);
  }
  ignoreRuntimeFolder(target);
  return result;
}
