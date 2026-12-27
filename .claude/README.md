# Configuração Claude Code — ai-multi-task

Agentes da esteira multiagente para o Claude Code, em `.claude/agents/`:

| Agente | Arquivo | Model |
|---|---|---|
| Coordenador | [agents/coordinator.md](agents/coordinator.md) | opus |
| Desenvolvedor | [agents/developer.md](agents/developer.md) | opus |
| QA | [agents/qa.md](agents/qa.md) | opus |
| Reviewer | [agents/reviewer.md](agents/reviewer.md) | opus |

## Uso

```bash
claude --agent coordinator
```

O Coordenador conduz a fila e chama os demais papéis como subagentes. Os
contratos completos ficam em [`../ai-squad/`](../ai-squad/) (`workflow.md`,
`roles/`, `runtime.json`); estes arquivos apenas apontam para eles e **não
duplicam regras**. Depois de alterar um agente, reinicie o Claude Code.

## Separação de papéis

`disallowedTools` tira de cada papel o que o contrato proíbe:

| Agente | Bloqueado | Motivo |
|---|---|---|
| Coordenador | `Edit` | não implementa; `Write` fica para os registros em `.agent-runtime/` |
| Desenvolvedor | `Agent` | não delega o card |
| QA e Reviewer | `Write`, `Edit`, `Agent` | não corrigem a entrega que avaliam |

O bloqueio vale para as ferramentas de edição. O QA e o Reviewer ainda têm
`Bash`, necessário para build e testes, então a regra de não alterar código
continua dependendo também do contrato.

## Modelos

A seleção de modelo por papel também existe em `runtime.json` → `models.claude`.
Em caso de divergência com o frontmatter destes arquivos, vale o `runtime.json`.

## Outros provedores

- GPT/Codex: [`../.codex/README.md`](../.codex/README.md)
- OpenCode (Freellmapi): [`../.opencode/opencode.json`](../.opencode/opencode.json)
