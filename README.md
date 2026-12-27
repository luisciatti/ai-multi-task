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

## Usar com o Orca

O [Orca](https://orca.dev) é o painel da esteira: abre os agentes e mostra quem
está trabalhando, quem terminou e quem precisa de você. É gratuito e roda em
Windows, macOS e Linux. Os comandos abaixo são para o PowerShell.

### Todo dia

1. Abra o Orca e clique em **main**, embaixo do projeto, na barra lateral. Não
   use a área **Home**: lá não existe projeto nem o agente `coordinator`.
2. Abra um terminal no **+** ao lado das abas e rode:

   ```powershell
   claude --agent coordinator
   ```

3. Confira se o topo mostra `@coordinator` e diga o que ele deve fazer. Para só
   testar, sem mexer em nada:

   > Confira a configuração e me diga o que falta, sem iniciar nenhum card.

O selo **Precisa de você** na barra lateral indica um agente parado esperando
sua resposta. No Claude, **Shift+Tab** alterna entre aprovar cada ação e o modo
automático.

### Primeira vez em um computador

Você precisa de Git, Node 20.11 ou mais novo e do Claude Code.

1. Instale o Orca por <https://orca.dev/download>.
2. No Orca, em **Settings**:
   - **General → Orca CLI**: registre o comando `orca`.
   - **Agents → Agent Permissions**: escolha **Manual**. O padrão deixa os
     agentes agirem sem perguntar.
3. Em um PowerShell novo, com o Orca aberto, baixe este repositório e conecte:

   ```powershell
   git clone https://github.com/luisciatti/ai-multi-task "$HOME\orca\projects\ai-multi-task"
   cd "$HOME\orca\projects\ai-multi-task"
   node scripts/squad.mjs check

   orca status --json
   orca skills install --skill orca-cli --skill orchestration
   orca repo add --path "$PWD" --json
   orca agent installed --json
   ```

   O `check` termina com `OK: esteira válida`; o aviso de valores a preencher é
   esperado, porque este repositório é o modelo. O último comando lista as IAs
   que o Orca encontrou.
4. Antes de trabalhar em um projeto real, autentique o GitHub e ligue a
   comunicação entre os agentes. Depois feche e reabra o Orca, porque o `setx`
   só vale para programas abertos em seguida.

   ```powershell
   gh auth login
   setx CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS 1
   ```

### Conectar outro projeto

A esteira trabalha dentro do repositório de cada projeto. Copie
`templates/project.json` para `projects/meu-projeto.json`, preencha os valores
([como preencher](projects/README.md)) e, na pasta deste repositório, rode:

```powershell
node scripts/squad.mjs init "C:\caminho\meu-projeto" --config projects/meu-projeto.json
node scripts/squad.mjs check "C:\caminho\meu-projeto" --strict
orca repo add --path "C:\caminho\meu-projeto" --json
```

Faça o commit dos arquivos criados na branch base do projeto: cada agente
trabalha em uma cópia feita a partir do Git e só enxerga o que foi commitado.
Depois, siga os passos de [Todo dia](#todo-dia) nesse projeto.

### Conectar outras IAs

O Claude sozinho já cobre todos os papéis. Para incluir Codex e OpenCode:

```powershell
npm install -g @openai/codex opencode-ai
codex login
```

Clique em **Refresh** em **Settings → Agents** e confira com
`orca agent installed --json`. O OpenCode também precisa do FreeLLMAPI aberto na
sua máquina; veja [`.opencode/README.md`](.opencode/README.md).

### Problemas comuns

| O que aparece | O que fazer |
|---|---|
| `--agent 'coordinator' not found` | o terminal está na pasta errada; abra pelo **main** do projeto |
| `Not a valid git repository` | entre na pasta do repositório antes do `orca repo add` |
| `Login expired` | digite só `/login`, sem `run` antes, e conclua no navegador |
| o topo mostra `@claude` | é o agente padrão; saia com `/exit` e abra com `--agent coordinator` |
| uma IA não aparece na lista | instale e faça login nela no terminal e clique em **Refresh** |

Usar IAs diferentes no mesmo card e outros cuidados:
[`ai-squad/guides/orca.md`](ai-squad/guides/orca.md).

## Rápido início sem o Orca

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
