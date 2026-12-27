# ai-multi-task

Esteira multiagente de engenharia — pipeline de cards do quadro até PRs prontos
para avaliação humana, com refinamento, implementação, QA e code review
independentes.

## Provedores de IA suportados

| Provedor | Diretório | Uso |
|---|---|---|
| **Claude Code** | `.claude/agents/` | Agentes com modelo Opus |
| **Codex (GPT)** | `.codex/` | Subagentes do Codex CLI |
| **OpenCode (FreeLLMAPI)** | `.opencode/` | Roteador local em `localhost:3001` |

## Estrutura

```
ai-multi-task/
├─ ai-squad/              # Contratos da esteira (workflow, roles, guides)
│  ├─ workflow.md       # Fluxo completo: estados, gates, protocolos
│  ├─ runtime.json      # Config única: comandos, modelos, capacidade
│  ├─ runtime.md        # Manual do runtime
│  ├─ roles/            # Papéis: coordinator, developer, qa, reviewer
│  ├─ guides/           # Guias técnicos: jira, azure-devops, medicao, etc.
│  ├─ bootstrap.md      # Script de inicialização do coordinator
│  └─ README.md         # Documentação da pasta
├─ AGENTS.md            # Instruções para GPT/Codex
├─ .claude/             # Config Claude Code
│  └─ agents/           # Agentes (coordinator.md, developer.md, qa.md, reviewer.md)
├─ .opencode/           # Config OpenCode / Freellmapi
│  ├─ opencode.json     # Provider Freellmapi, modelos, sandbox
│  └─ prompts/          # Prompts para cada agente
├─ .codex/              # Config Codex (GPT)
│  ├─ config.toml       # Teto de subagentes
│  └─ agents/           # developer.toml, qa.toml, reviewer.toml
├─ orca.yaml            # Configuração do Orca (painel dos agentes)
├─ scripts/squad.mjs    # Instala (init) e valida (check) a esteira
├─ templates/           # Modelo de valores por projeto
├─ projects/            # Valores de cada projeto que usa a esteira
├─ tests/               # Testes do CLI (node --test)
├─ .github/
│  └─ workflows/
│     └─ ci.yml          # CI: valida e testa em Linux e Windows
└─ PROJECT_PLAN.md      # Plano de implementação
```

## Rápido início

### Claude Code

```bash
claude --agent coordinator
# O coordinator conduz a fila e chama os outros papéis como subagentes.
```

### Codex CLI

```bash
codex login
codex
# Peça que assuma o papel Coordenador (ai-squad/roles/coordinator.md).
```

### OpenCode (Freellmapi)

```bash
export FREELLMAPI_API_KEY=freellmapi-...   # PowerShell: $env:FREELLMAPI_API_KEY = "..."
opencode
```

O FreeLLMAPI precisa estar aberto na sua máquina; veja
[`.opencode/README.md`](.opencode/README.md).

## Usar em um projeto

Instale a esteira no repositório do projeto e valide (Node 20.11+, sem `npm install`):

```bash
node scripts/squad.mjs init ../meu-projeto --config projects/meu-projeto.json
node scripts/squad.mjs check ../meu-projeto --strict
```

Passo a passo em [`projects/README.md`](projects/README.md).

## Ver os agentes trabalhando

O painel não é um aplicativo próprio: usamos o [Orca](https://orca.dev), que é
gratuito e já conecta Claude Code, Codex e OpenCode. Configuração e cuidados em
[`ai-squad/guides/orca.md`](ai-squad/guides/orca.md).

## Fluxo da esteira

```text
DISCOVERED -> REFINING -> REFINED -> CLAIM_AUTHORIZED -> CLAIMED
  -> IN_DEVELOPMENT -> DEV_READY(SHA) -> DRAFT_PR_OPEN
  -> QA_RUNNING + REVIEW_RUNNING
     -> QA_REJECTED ou REVIEW_REJECTED -> IN_DEVELOPMENT (novo SHA)
     -> QA_APPROVED + REVIEW_APPROVED -> GATES_APPROVED
  -> PR_READY -> WORKTREE_CLOSED ou WORKTREE_RETAINED
```

## Customizações

Edite `ai-squad/runtime.json` para:
- Comandos (`install`, `build`, `test`, etc.)
- Modelos por papel (`models.claude`, `models.codex`, `models.open-code`)
- Capacidade (`developerWip`, `qaWip`, `reviewerWip`)
- Hosts permitidos (`networkAllowHostsByEngine`)

## Roadmap

Ver `PROJECT_PLAN.md` para as fases de implementação detalhadas.

---

Baseado no projeto [ai-squad](https://github.com/lucasmarujo/ai-squad).