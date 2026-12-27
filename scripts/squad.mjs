#!/usr/bin/env node
// CLI da esteira. Só usa a biblioteca padrão do Node (20+), sem instalação.
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { checkAll } from './lib/check.mjs';
import { installSquad } from './lib/init.mjs';

const USAGE = `Uso:
  node scripts/squad.mjs check [pasta] [--strict]
  node scripts/squad.mjs init <pasta> [--config projects/<projeto>.json]

init      instala a esteira em outro repositório, sem sobrescrever arquivos
--config  valores do projeto (copie templates/project.json)
check     valida contratos, configuração e links
--strict  trata {{PLACEHOLDER}} pendente como erro (use em projeto real)`;

function runCheck(root, strict) {
  const issues = checkAll(root, { strict });
  for (const { level, message } of issues) console.log(`${level === 'error' ? 'ERRO ' : 'AVISO'} ${message}`);
  const errors = issues.filter(({ level }) => level === 'error').length;
  console.log(errors === 0 ? 'OK: esteira válida' : `Falhou: ${errors} erro(s)`);
  return errors === 0 ? 0 : 1;
}

function runInit(target, config) {
  const { created, kept } = installSquad(resolve(import.meta.dirname, '..'), target, config);
  console.log(`${created.length} arquivo(s) criado(s) em ${target}`);
  for (const path of kept) console.log(`MANTIDO ${path} (já existia; confira se aponta para ai-squad/)`);
  return runCheck(target, false);
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { strict: { type: 'boolean', default: false }, config: { type: 'string' } },
  });
  const [command, folder] = positionals;
  if (command === 'check') return runCheck(resolve(folder ?? '.'), values.strict);
  if (command === 'init' && folder) return runInit(resolve(folder), values.config);
  console.log(USAGE);
  return command === undefined ? 0 : 2;
}

try {
  process.exitCode = main();
} catch (cause) {
  console.error(`Erro: ${cause.message}`);
  process.exitCode = 2;
}
