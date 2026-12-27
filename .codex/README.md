# Configuração Codex — ai-multi-task

| Arquivo | Finalidade |
|---|---|
| [config.toml](config.toml) | teto de subagentes do projeto |
| [agents/developer.toml](agents/developer.toml) | papel Desenvolvedor |
| [agents/qa.toml](agents/qa.toml) | papel QA |
| [agents/reviewer.toml](agents/reviewer.toml) | papel Reviewer |

## Uso

```bash
codex login
codex
```

Na primeira vez, marque a pasta como confiável: sem isso o Codex ignora o
`.codex/` do projeto. O Codex lê o [`AGENTS.md`](../AGENTS.md) sozinho. Na
primeira mensagem, peça que ele assuma o papel Coordenador conforme
`ai-squad/roles/coordinator.md`; ele chama os outros três como subagentes.

## Modelos

Os agentes não fixam modelo, então herdam o da sessão. Para fixar por papel,
acrescente `model = "<modelo disponível na sua conta>"` no `.toml` do papel e
registre o mesmo valor em `runtime.json` → `models.codex`.

## Limite conhecido

O Codex não deixa um agente do projeto ter sandbox diferente da sessão que o
chamou. Por isso "QA e Reviewer não editam código" é regra de instrução aqui,
não bloqueio técnico como no Claude Code e no OpenCode.
