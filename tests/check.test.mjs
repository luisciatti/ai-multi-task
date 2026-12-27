import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkAll, findPlaceholders } from '../scripts/lib/check.mjs';
import { REPO, copyRepo, edit, errorsOf } from './helpers.mjs';

test('o próprio repositório é válido', () => {
  assert.deepEqual(errorsOf(checkAll(REPO)), []);
});

test('placeholder pendente é aviso no modelo e erro com --strict', () => {
  assert.ok(checkAll(REPO).some(({ level, message }) => level === 'warning' && message.includes('project.name')));
  assert.ok(errorsOf(checkAll(REPO, { strict: true })).some((message) => message.includes('project.name')));
});

test('findPlaceholders percorre objetos e listas', () => {
  assert.deepEqual(findPlaceholders({ a: { b: '{{X}}' }, c: ['ok', 'pre-{{Y}}'], d: 1, e: null }), ['a.b', 'c.1']);
});

test('JSON inválido em runtime.json é erro', (t) => {
  const root = copyRepo(t);
  edit(root, 'ai-squad/runtime.json', (text) => text.slice(0, -5));
  assert.ok(errorsOf(checkAll(root)).some((message) => message.includes('não é JSON válido')));
});

test('WIP acima do teto de agentes é erro', (t) => {
  const root = copyRepo(t);
  edit(root, 'ai-squad/runtime.json', (text) => text.replace('"developerWip": 3', '"developerWip": 9'));
  assert.ok(errorsOf(checkAll(root)).some((message) => message.includes('passam do teto')));
});

test('papel removido e link quebrado são erros', (t) => {
  const root = copyRepo(t);
  rmSync(join(root, 'ai-squad/roles/qa.md'));
  const errors = errorsOf(checkAll(root));
  assert.ok(errors.includes('ai-squad/roles/qa.md ausente'));
  assert.ok(errors.some((message) => message.includes('link quebrado')));
});

test('.agent-runtime precisa estar no .gitignore', (t) => {
  const root = copyRepo(t);
  edit(root, '.gitignore', (text) => text.replace('.agent-runtime/', ''));
  assert.ok(errorsOf(checkAll(root)).some((message) => message.includes('.agent-runtime')));
});

test('QA do Claude sem bloqueio de edição é erro', (t) => {
  const root = copyRepo(t);
  edit(root, '.claude/agents/qa.md', (text) => text.replace(/^disallowedTools:.*\n/m, ''));
  const errors = errorsOf(checkAll(root));
  assert.ok(errors.includes('.claude/agents/qa.md: disallowedTools deve bloquear Edit'));
});

test('agente do Codex sem developer_instructions é erro', (t) => {
  const root = copyRepo(t);
  edit(root, '.codex/agents/reviewer.toml', (text) => text.replace('developer_instructions', 'instructions'));
  const errors = errorsOf(checkAll(root));
  assert.ok(errors.includes('.codex/agents/reviewer.toml: campo obrigatório developer_instructions ausente'));
});

test('papel do OpenCode que o coordenador não consegue chamar é erro', (t) => {
  const root = copyRepo(t);
  edit(root, '.opencode/opencode.json', (text) => text.replace('"mode": "subagent"', '"mode": "primary"'));
  assert.ok(errorsOf(checkAll(root)).includes('.opencode/opencode.json: developer deve ter mode "subagent"'));
});
