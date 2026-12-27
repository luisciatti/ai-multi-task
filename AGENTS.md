# AGENTS.md — ai-multi-task

Instruções para agentes de engenharia (GPT/Codex e demais agentes que leem
`AGENTS.md`). O contrato completo da esteira multiagente está em
[`ai-squad/workflow.md`](ai-squad/workflow.md).

## Inicialização (leia nesta ordem)

1. [`ai-squad/workflow.md`](ai-squad/workflow.md) — contrato integral da
   esteira: responsabilidades, estados, gates e protocolo de comunicação (§14).
2. Seu papel em [`ai-squad/roles/`](ai-squad/roles/) — `coordinator.md`,
   `developer.md`, `qa.md`, `reviewer.md` ou `analyst.md`.
3. [`ai-squad/runtime.json`](ai-squad/runtime.json) — configuração única do
   projeto: comandos, quadro, code host, sandbox, capacidade e modelos.
4. [`ai-squad/runtime.md`](ai-squad/runtime.md) — operação do runtime.
5. Guias técnicos conforme a tarefa: [`ai-squad/guides/`](ai-squad/guides/).

## Regras inegociáveis

- Todo `{{PLACEHOLDER}}` em `runtime.json` é um valor a confirmar — **não
  presuma**; pergunte ao operador quando não preenchido.
- Não escolha card livremente: só faça claim após `CLAIM_AUTHORIZED` do
  coordenador.
- Trabalhe em worktree exclusivo, destacado da branch base configurada.
- QA e code review são independentes e impeditivos, cada um em worktree
  própria destacada no SHA entregue.
- A operação entrega PRs prontos (`PR_READY`); **nunca faça merge**.
- Escrita no quadro segue o §14: create/edit não prova nada — só leitura
  independente. Só o coordenador escreve no quadro.

## Fluxo de estados

```text
DISCOVERED -> REFINING -> REFINED -> CLAIM_AUTHORIZED -> CLAIMED
  -> IN_DEVELOPMENT -> DEV_READY(SHA) -> DRAFT_PR_OPEN
  -> QA_RUNNING + REVIEW_RUNNING
     -> QA_REJECTED ou REVIEW_REJECTED -> IN_DEVELOPMENT (novo SHA)
     -> QA_APPROVED + REVIEW_APPROVED -> GATES_APPROVED
  -> PR_READY -> WORKTREE_CLOSED ou WORKTREE_RETAINED
```

## Provedores de modelo

Os papéis podem rodar em qualquer engine suportado; a seleção e os modelos por
papel ficam em `runtime.json` → `models`:

| Engine | Uso | Config |
|---|---|---|
| `claude` | Claude Code (`.claude/agents/`) | `models.claude` |
| `codex` | Codex CLI (lê `AGENTS.md`) | `models.codex` |
| `open-code` | OpenCode + Freellmapi (`.opencode/opencode.json`) | `models.open-code` |
| `gpt` | GPT via API/CLI (`.gpt/`) | `models.gpt` |

Hosts de rede liberados por engine: `sandbox.networkAllowHostsByEngine`.
