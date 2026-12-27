# Configuração Claude Code — ai-multi-task

Agentes da esteira multiagente para o Claude Code, em `.claude/agents/`:

| Agente | Arquivo | Model |
|---|---|---|
| Coordenador | [agents/coordinator.md](agents/coordinator.md) | opus |
| Desenvolvedor | [agents/developer.md](agents/developer.md) | opus |
| QA | [agents/qa.md](agents/qa.md) | opus |
| Reviewer | [agents/reviewer.md](agents/reviewer.md) | opus |

## Uso

1. Abra o Claude Code na raiz deste repositório.
2. Autorize o escopo com o Coordenador — ele conduz a fila; os demais papéis
   são invocados por ele via Task.
3. Os contratos completos ficam em [`../ai-squad/`](../ai-squad/)
   (`workflow.md`, `roles/`, `runtime.json`). Estes arquivos apenas apontam
   para eles; **não duplicam regras**.

## Modelos

A seleção de modelo por papel também existe em `runtime.json` → `models.claude`.
Em caso de divergência com o frontmatter destes arquivos, vale o `runtime.json`.

## Outros provedores

- GPT/Codex: [`../AGENTS.md`](../AGENTS.md)
- OpenCode (Freellmapi): [`../.opencode/opencode.json`](../.opencode/opencode.json)
