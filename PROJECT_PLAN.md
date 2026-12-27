# Plano de Implementação - Esteira Multiagente AI Squad

## Visão Geral
Implementar o sistema de estaifa multiagente do `ai-squad` no repositório `ai-multi-task` com suporte para:
- CMS atuais: Claude, GPT (via Anthropic/OpenAI)
- OpenCode (Freellmapi) como engine
- Múltiplos projetos organizados
- Trabalha em branches separadas
- GitHub Actions para CI/CD
- Merge apenas após aprovação dos testes

---

## Situação

O texto das fases abaixo é o plano original. O que foi feito, e onde difere:

| Fase | Situação | Diferença em relação ao plano |
|---|---|---|
| 1. Estrutura base | feita | caminhos dos contratos corrigidos para `ai-squad/` |
| 2. Codex e OpenCode | feita | `.codex/` fica na raiz, onde o Codex procura; OpenCode usa `.opencode/` |
| 3. Claude Code | feita | QA e Reviewer com edição bloqueada |
| 4. Testes | feita | `scripts/squad.mjs` em Node no lugar dos `.sh`, para rodar no Windows |
| 5 e 7. Vários projetos | feita | cada projeto fica no próprio repositório; aqui só os valores, em `projects/` |
| 6. GitHub Actions | feita | um workflow só, em Linux e Windows |
| Painel dos agentes | feita com o Orca | aplicativo próprio descartado, porque já existe pronto |

Falta usar em um projeto real: preencher os valores e passar um card pela
esteira do início ao fim.

---

## Arvore de Branches (Git Flow)

```
main (base)
├── feature/ai-squad-structure          # Estrutura base do ai-squad
├── feature/claude-agents                # Adaptação para Claude Code
├── feature/codex-agents                 # Adaptação para Codex (OpenCode/Freellmapi)
├── feature/integration-tests            # Testes de integração entre engines
├── feature/github-actions                # CI/CD com GitHub Actions
├── feature/multi-project-support        # Suporte para múltiplos projetos
├── feature/organization-structure       # Estrutura organizada por projetos
├── main-integration                      # Branch de integração principal
└── main                                # Merge after success
```

---

## Passo a Passo da Implementação

### **PHASE 1: Estrutura Base (branch: `feature/ai-squad-structure`)**

#### Etapa 1.1: Estrutura de Diretórios e Arquivos
**Commits:**
1. `feat: criar estrutura de diretórios para ai-squad`
2. `feat: adicionar workflow.md da esteira multiagente`
3. `feat: configurar runtime.json com placeholders`
4. `feat: implementar bootstrap.md para inicialização`

**Arquivos:**
- `ai-squad/` (pasta principal do sistema)
  - `workflow.md` - Definição completa do workflow
  - `runtime.json` - Configuração dinâmica
  - `runtime.md` - Modos de execução e contratos
  - `bootstrap.md` - Prompts de inicialização
  - `roles/` - Papéis dos agentes
    - `coordinator.md`
    - `developer.md`
    - `qa.md`
    - `reviewer.md`
    - `analyst.md`
    - `documentador.md`
  - `guides/` - Guias de adaptação
    - `jira.md`
    - `azure-devops.md`
    - `configuracao-ambiente.md`
    - `medicao-e-instrumentos.md`
    - `qa-produto-modelo.md`
    - `local-ports.md`

---

### **PHASE 2: Integração com CMS (branch: `feature/codex-agents`)**

#### Etapa 2.1: Agentes para OpenCode (Freellmapi)
**Commits:**
1. `feat: criar agent-opencode.md com integração Freellmapi`
2. `feat: configurar runtime.json com modelos OpenCode`
3. `feat: implementar handoffs específicos para OpenCode`
4. `feat: adicionar exemplos de prompts de inicialização`

**Arquivos:**
- `ai-squad/.codex/` (configuração do Codex)
  - `AGENTS.md` - Direcionamento para as specs
  - `config.toml` - Configurações do Codex
  - `agents/`
    - `coordinator.toml`
    - `developer.toml`
    - `qa.toml`
    - `reviewer.toml`

**Função:** Os arquivos `.toml` definem os prompts, agentes autorizados, ferramentas permitidas e adaptação do workflow para agentes OpenCode.

---

### **PHASE 3: Integração com Claude Code (branch: `feature/claude-agents`)**

#### Etapa 3.1: Agentes para Claude
**Commits:**
1. `feat: criar estrutura .claude/ para Claude Code`
2. `feat: implementar .claude/agents/coordinator.md`
3. `feat: implementar .claude/agents/developer.md`
4. `feat: implementar .claude/agents/qa.md`
5. `feat: implementar .claude/agents/reviewer.md`

**Arquivos:**
- `.claude/agents/`
  - `coordinator.md` - com frontmatter executável
  - `developer.md` - com frontmatter executável
  - `qa.md` - com frontmatter executável
  - `reviewer.md` - com frontmatter executável

**Frontmatter:** Cada arquivo contém instruções executáveis que configuram o agente para lidar com o workflow.

---

### **PHASE 4: Testes de Integração (branch: `feature/integration-tests`)**

#### Etapa 4.1: Scripts e Testes de Validação
**Commits:**
1. `feat: criar script de validação de configuração`
2. `feat: implementar tests.sh para verificação de arquivos`
3. `feat: adicionar exemplo runtime completo para teste`
4. `feat: criar workflow de CI para validação`

**Arquivos:**
- `scripts/`
  - `validate-config.sh` - Verifica runtime.json válido
  - `generate-runtime-example.sh` - Gera exemplo preenchido
  - `check-integrity.sh` - Verifica integridade do sistema
- `.github/workflows/`
  - `ci.yaml` - Workflow de CI
  - `ci-validate-config.yaml` - Validação de configuração
  - `ci-integration-tests.yaml` - Testes de integração

---

### **PHASE 5: Estrutura Organizada por Projetos (branch: `feature/organization-structure`)**

#### Etapa 5.1: Suporte para Múltiplos Projetos
**Commits:**
1. `feat: restructure runtime.json para suporte multi-projeto`
2. `feat: criar templates por projeto`
3. `feat: implementar CLI para criar novos projetos`
4. `feat: documentar organização de projetos`

**Arquivos:**
- `templates/`
  - `project-template.yaml` - Template para novo projeto
- `cli/`
  - `create-project.sh` - Script para criar projetos
  - `list-projects.sh` - Script para listar projetos
- `docs/organization.md` - Documentação de organização

---

### **PHASE 6: GitHub Actions & CI/CD (branch: `feature/github-actions`)**

#### Etapa 6.1: Workflows de GitHub Actions
**Commits:**
1. `feat: configurar .github/workflows/ci.yaml`
2. `feat: adicionar etapa de lint do JSON`
3. `feat: implementar testes de integração`
4. `feat: criar workflow de_build do exemplo`
5. `feat: configurar notificações de merge`

**Arquivos:**
- `.github/workflows/ci.yaml`
- `.github/workflows/ci-validate-config.yaml`
- `.github/workflows/ci-integration-tests.yaml`

**Features:**
- Validação de JSON em runtime.json
- Testes de integridade dos arquivos
- Verificação de placeholders não preenchidos
- Construção de exemplo com runtime completo
- Notificações de sucesso/falha

---

### **PHASE 7: Estrutura Final de Projetos (branch: `main-integration`)**

#### Etapa 7.1: Organizar Múltiplos Projetos
**Commits:**
1. `feat: criar estrutura de projetos organizados`
2. `feat: implementar runtime.json por projeto`
3. `feat: criar README.md global`
4. `feat: documentar estrutura completa`

**Estrutura Final:**
```
ai-multi-task/
├── .github/
│   └── workflows/
│       ├── ci.yaml
│       ├── ci-validate-config.yaml
│       └── ci-integration-tests.yaml
├── docs/
│   ├── workflow-overview.md
│   ├── agent-roles.md
│   ├── integration-with-CMS.md
│   └── project-organization.md
├── ai-squad/ (Template base)
├── projects/
│   ├── projeto-exemplo-1/
│   │   ├── ai-squad/ (Template preenchido)
│   │   └── runtime.json (configurado)
│   ├── projeto-exemplo-2/
│   └── novo-projecto dir/
├── cli/
│   ├── create-project.sh
│   └── list-projects.sh
├── templates/
│   └── project-template.yaml
├── scripts/
│   ├── validate-config.sh
│   ├── generate-runtime-example.sh
│   └── check-integrity.sh
└── README.md
```

---

## Especificações Críticas

### 1. **runtime.json - Estrutura Completa**

```json
{
  "schemaVersion": 1,
  "projects": [
    {
      "id": "projeto-1",
      "name": "{{PROJECT_NAME}}",
      "slug": "{{PROJECT_SLUG}}",
      "repoUrl": "{{REPO_URL}}",
      "baseBranch": "{{BASE_BRANCH}}",
      "branchPattern": "{{BRANCH_PATTERN}}",
      // ... resto da estrutura
      "agents": {
        "coordinator": {
          "provider": "open-code", // ou "claude" ou "codex"
          "model": "{{MODEL_NAME}}"
        },
        "developer": {
          "provider": "open-code",
          "model": "{{MODEL_NAME}}"
        },
        // ...
      }
    }
  ]
}
```

### 2. **Agent Configuration (.toml para OpenCode, .md para Claude)**

#### File: `ai-squad/.codex/config.toml`
```toml
workflow = "../ai-squad/workflow.md"
agents_config = "../ai-squad/roles/"

[constraints]
max_agents = 10
max_wip_developer = 3
max_wip_qa = 2
max_wip_reviewer = 2

[network]
allowed_mcp = ["ticket-tool", "spec-tool"]
```

### 3. **GitHub Actions Workflow**

```yaml
name: Validate & Test

on: [push, pull_request]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: bash scripts/validate-config.sh
      - run: bash scripts/check-integrity.sh
```

---

## Comunicação do Plano

Vou implementar este plano passo a passo, criando:
1. Estrutura no branch `feature/ai-squad-structure`
2. Testando cada fase em branches separadas
3. Validação via GitHub Actions
4. Merge para `main` quando tudo passar

Vamos começar?
