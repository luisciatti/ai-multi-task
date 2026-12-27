// Verificações da esteira. Cada função devolve uma lista de { level, message }.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

export const ROLES = ['coordinator', 'developer', 'qa', 'reviewer'];

/** Só o que a esteira instala: links dos outros documentos do projeto não são assunto dela. */
const SQUAD_DOCS = ['ai-squad', '.claude/README.md', '.claude/agents', '.codex', '.opencode', 'AGENTS.md', 'CLAUDE.md'];
const STATES = ['DISCOVERED', 'CLAIM_AUTHORIZED', 'DEV_READY', 'DRAFT_PR_OPEN', 'GATES_APPROVED', 'PR_READY'];

const error = (message) => ({ level: 'error', message });
const warning = (message) => ({ level: 'warning', message });

const read = (root, path) => {
  const file = join(root, path);
  return existsSync(file) ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : null;
};

function readJson(root, path) {
  const text = read(root, path);
  if (text === null) return { problem: error(`${path} ausente`) };
  try {
    return { data: JSON.parse(text) };
  } catch (cause) {
    return { problem: error(`${path} não é JSON válido: ${cause.message}`) };
  }
}

/** Lista "caminho.da.chave" de todo valor que ainda contém {{PLACEHOLDER}}. */
export function findPlaceholders(value, path = '') {
  if (typeof value === 'string') return /\{\{\w+\}\}/.test(value) ? [path] : [];
  if (value === null || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, child]) => findPlaceholders(child, path ? `${path}.${key}` : key));
}

export function checkRuntime(root, { strict = false } = {}) {
  const { data, problem } = readJson(root, 'ai-squad/runtime.json');
  if (problem) return [problem];
  const issues = [];

  const pending = findPlaceholders(data);
  if (pending.length > 0) {
    const message = `runtime.json tem ${pending.length} valor(es) a preencher: ${pending.join(', ')}`;
    issues.push(strict ? error(message) : warning(message));
  }

  const { maxAgentsIncludingCoordinator: max, developerWip, qaWip, reviewerWip } = data.capacity ?? {};
  const limits = [max, developerWip, qaWip, reviewerWip];
  if (!limits.every((n) => Number.isInteger(n) && n > 0)) {
    issues.push(error('capacity deve ter os quatro limites como inteiros positivos'));
  } else if (1 + developerWip + qaWip + reviewerWip > max) {
    issues.push(error(`capacity: coordenador + WIPs passam do teto de ${max} agentes`));
  }
  return issues;
}

export function checkContracts(root) {
  const issues = [];
  const workflow = read(root, 'ai-squad/workflow.md');
  if (workflow === null) return [error('ai-squad/workflow.md ausente')];
  for (const state of STATES) {
    if (!workflow.includes(state)) issues.push(error(`workflow.md não define o estado ${state}`));
  }
  for (const role of ROLES) {
    if (read(root, `ai-squad/roles/${role}.md`) === null) issues.push(error(`ai-squad/roles/${role}.md ausente`));
  }
  if (!/^\.agent-runtime\/?$/m.test(read(root, '.gitignore') ?? '')) {
    issues.push(error('.gitignore precisa ignorar .agent-runtime/ (workflow §14)'));
  }
  return issues;
}

/** Papéis de portão avaliam a entrega; não podem ter ferramenta de edição. */
const GATE_ROLES = ['qa', 'reviewer'];

export function checkClaude(root) {
  return ROLES.flatMap((role) => {
    const path = `.claude/agents/${role}.md`;
    const header = read(root, path)?.match(/^---\n([\s\S]*?)\n---/)?.[1];
    if (header === undefined) return [error(`${path} ausente ou sem frontmatter`)];
    const field = (name) => header.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim() ?? '';
    const issues = [];
    if (field('name') !== role) issues.push(error(`${path}: name deve ser "${role}"`));
    if (!field('description')) issues.push(error(`${path}: description ausente`));
    if (GATE_ROLES.includes(role)) {
      const blocked = field('disallowedTools').split(',').map((tool) => tool.trim());
      for (const tool of ['Write', 'Edit']) {
        if (!blocked.includes(tool)) issues.push(error(`${path}: disallowedTools deve bloquear ${tool}`));
      }
    }
    return issues;
  });
}

export function checkCodex(root) {
  // O coordenador é a própria sessão do Codex; só os demais viram subagentes.
  return ROLES.filter((role) => role !== 'coordinator').flatMap((role) => {
    const path = `.codex/agents/${role}.toml`;
    const text = read(root, path);
    if (text === null) return [error(`${path} ausente`)];
    return ['name', 'description', 'developer_instructions']
      .filter((key) => !new RegExp(`^${key} = \\S`, 'm').test(text))
      .map((key) => error(`${path}: campo obrigatório ${key} ausente`));
  });
}

export function checkOpenCode(root) {
  const path = '.opencode/opencode.json';
  const { data, problem } = readJson(root, path);
  if (problem) return [problem];
  return ROLES.flatMap((role) => {
    const agent = data.agent?.[role];
    if (!agent) return [error(`${path}: agente ${role} ausente`)];
    const issues = [];
    const mode = role === 'coordinator' ? 'primary' : 'subagent';
    if (agent.mode !== mode) issues.push(error(`${path}: ${role} deve ter mode "${mode}"`));
    if (GATE_ROLES.includes(role) && agent.permission?.edit !== 'deny') {
      issues.push(error(`${path}: ${role} deve ter permission.edit "deny"`));
    }
    const prompt = agent.prompt?.match(/^\{file:(.+)\}$/)?.[1];
    if (prompt && !existsSync(join(root, '.opencode', prompt))) issues.push(error(`${path}: prompt ${prompt} ausente`));
    return issues;
  });
}

function markdownFiles(path) {
  if (!existsSync(path)) return [];
  if (!statSync(path).isDirectory()) return path.endsWith('.md') ? [path] : [];
  return readdirSync(path)
    .filter((name) => name !== 'node_modules')
    .flatMap((name) => markdownFiles(join(path, name)));
}

export function checkLinks(root, paths = SQUAD_DOCS) {
  const files = paths.flatMap((path) => markdownFiles(join(root, path)));
  return files.flatMap((file) => {
    const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
    const targets = [...text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)].map((match) => match[1]);
    return targets
      .filter((target) => !/^[a-z]+:/i.test(target) && !existsSync(join(dirname(file), decodeURI(target))))
      .map((target) => error(`${relative(root, file)}: link quebrado para ${target}`));
  });
}

export function checkAll(root, options) {
  return [
    ...checkRuntime(root, options),
    ...checkContracts(root),
    ...checkClaude(root),
    ...checkCodex(root),
    ...checkOpenCode(root),
    ...checkLinks(root),
  ];
}
