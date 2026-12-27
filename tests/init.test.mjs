import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkAll, checkLinks } from '../scripts/lib/check.mjs';
import { fillPlaceholders, installSquad } from '../scripts/lib/init.mjs';
import { REPO, errorsOf } from './helpers.mjs';

function newProject(t, remote = 'https://github.com/acme/loja.git') {
  const base = mkdtempSync(join(tmpdir(), 'squad-init-'));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const target = join(base, 'Loja Exemplo');
  mkdirSync(target);
  execFileSync('git', ['init', '-q', target]);
  execFileSync('git', ['-C', target, 'remote', 'add', 'origin', remote]);
  return target;
}

const runtimeOf = (target) => JSON.parse(readFileSync(join(target, 'ai-squad/runtime.json'), 'utf8'));

test('init instala uma esteira válida e lê os dados do Git', (t) => {
  const target = newProject(t);
  installSquad(REPO, target);
  assert.deepEqual(errorsOf(checkAll(target)), []);
  assert.equal(runtimeOf(target).project.slug, 'loja-exemplo');
  assert.equal(runtimeOf(target).project.repoUrl, 'https://github.com/acme/loja.git');
  assert.match(readFileSync(join(target, 'AGENTS.md'), 'utf8'), /^# AGENTS\.md — Loja Exemplo/);
});

test('token na URL do remote não vai para o runtime.json', (t) => {
  const target = newProject(t, 'https://luis:segredo@github.com/acme/loja.git');
  installSquad(REPO, target);
  assert.equal(runtimeOf(target).project.repoUrl, 'https://github.com/acme/loja.git');
});

test('init preserva arquivos existentes e pode rodar de novo', (t) => {
  const target = newProject(t);
  writeFileSync(join(target, 'AGENTS.md'), '# meu arquivo\n');
  writeFileSync(join(target, '.gitignore'), 'dist');
  assert.deepEqual(installSquad(REPO, target).kept, ['AGENTS.md']);
  assert.deepEqual(installSquad(REPO, target).created, []);
  assert.equal(readFileSync(join(target, 'AGENTS.md'), 'utf8'), '# meu arquivo\n');
  assert.equal(readFileSync(join(target, '.gitignore'), 'utf8'), 'dist\n.agent-runtime/\n');
});

test('configuração completa passa no modo estrito', (t) => {
  const target = newProject(t);
  const config = JSON.parse(readFileSync(join(REPO, 'templates/project.json'), 'utf8'));
  for (const key of Object.keys(config)) config[key] = 'n/a';
  config.PRODUCTION_HOSTS = ['example.com', '**.example.com'];
  const file = join(target, '..', 'config.json');
  writeFileSync(file, JSON.stringify(config));
  installSquad(REPO, target, file);
  assert.deepEqual(errorsOf(checkAll(target, { strict: true })), []);
  assert.deepEqual(runtimeOf(target).sandbox.productionHosts, ['example.com', '**.example.com']);
});

test('chave desconhecida na configuração é recusada antes de escrever', (t) => {
  const target = newProject(t);
  const file = join(target, '..', 'config.json');
  writeFileSync(file, '{"PROJECT_NOME": "x"}');
  assert.throws(() => installSquad(REPO, target, file), /PROJECT_NOME/);
  assert.equal(existsSync(join(target, 'ai-squad')), false);
});

test('orca.yaml do projeto roda o comando de instalação dele', (t) => {
  const target = newProject(t);
  const file = join(target, '..', 'config.json');
  writeFileSync(file, '{"INSTALL_COMMAND": "npm ci"}');
  installSquad(REPO, target, file);
  assert.match(readFileSync(join(target, 'orca.yaml'), 'utf8'), /^scripts:\n {2}setup: "npm ci"$/m);
});

test('pasta que não é repositório Git é recusada', (t) => {
  const target = mkdtempSync(join(tmpdir(), 'squad-nogit-'));
  t.after(() => rmSync(target, { recursive: true, force: true }));
  assert.throws(() => installSquad(REPO, target), /não é a raiz de um repositório Git/);
});

test('template cobre exatamente os placeholders do runtime.json', () => {
  const runtime = readFileSync(join(REPO, 'ai-squad/runtime.json'), 'utf8');
  const names = new Set([...runtime.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]));
  const template = JSON.parse(readFileSync(join(REPO, 'templates/project.json'), 'utf8'));
  assert.deepEqual(Object.keys(template).sort(), [...names].sort());
});

test('valor sem configuração continua pendente', () => {
  assert.deepEqual(fillPlaceholders({ a: '{{X}}-{{Y}}', b: 3 }, { X: 'ok' }), { a: 'ok-{{Y}}', b: 3 });
});

test('links dos documentos do próprio repositório funcionam', () => {
  assert.deepEqual(checkLinks(REPO, ['README.md', 'PROJECT_PLAN.md', 'projects']), []);
});
