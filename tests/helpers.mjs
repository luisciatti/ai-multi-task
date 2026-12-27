import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';

export const REPO = resolve(import.meta.dirname, '..');

/** Copia o repositório para uma pasta temporária que o teste pode estragar. */
export function copyRepo(t) {
  const root = mkdtempSync(join(tmpdir(), 'squad-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  cpSync(REPO, root, {
    recursive: true,
    filter: (source) => !['.git', 'node_modules', '.agent-runtime'].includes(basename(source)),
  });
  return root;
}

/** Normaliza CRLF: no Windows o checkout do Git troca o fim de linha. */
export function edit(root, path, change) {
  const file = join(root, path);
  writeFileSync(file, change(readFileSync(file, 'utf8').replace(/\r\n/g, '\n')));
}

export const errorsOf = (issues) => issues.filter(({ level }) => level === 'error').map(({ message }) => message);
