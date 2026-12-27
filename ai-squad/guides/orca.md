# Orca: painel e condução dos agentes

O [Orca](https://github.com/stablyai/orca) é o aplicativo que abre os agentes
da esteira, mostra o que cada um está fazendo e deixa um coordenador chamar
workers de motores diferentes (Claude Code, Codex, OpenCode). É gratuito, de
código aberto (MIT) e roda em Windows, macOS e Linux. Este guia só adapta a
ferramenta; as regras continuam em [workflow.md](../workflow.md).

## O que cada peça faz

| Necessidade | Onde |
|---|---|
| Ver quem trabalha, terminou ou espera resposta | barra lateral e feed **Agents** do Orca |
| Uma worktree por agente | Orca cria; o contrato continua sendo o §5 do workflow |
| Coordenador que chama outros agentes | orquestração do Orca (experimental) |
| Papéis, estados, portões e carimbos | esta pasta |

O Orca mostra o estado da **sessão** (trabalhando, esperando, terminou). O
estado do **card** (`DEV_READY`, `QA_APPROVED`...) continua no PR e em
`.agent-runtime/`, conforme o §14. Sessão terminada não é portão aprovado.

## Preparação

1. Instale pelo site <https://orca.dev/download> e autentique antes, no
   terminal, cada CLI que for usar (`claude`, `codex`, `opencode`).
2. **Settings → Agents → Agent Permissions**: troque para **Manual** ou
   **Auto**. O padrão do Orca abre os agentes sem pedir permissão, e uma
   worktree separa arquivos, mas não isola a máquina.
3. **Settings → General → Orca CLI**: registre o comando `orca`. Em um terminal
   novo, com o Orca aberto, confira a conexão e instale as skills que ensinam os
   agentes a usar a orquestração:

   ```sh
   orca status --json
   orca skills install --skill orca-cli --skill orchestration
   ```

4. Adicione o repositório e veja quais CLIs o Orca encontrou. O `orca.yaml` e o
   `.worktreeinclude` da raiz são lidos automaticamente.

   ```sh
   orca repo add --path <caminho absoluto do repositório> --json
   orca agent installed --json
   ```

## Condução

Abra o coordenador na worktree principal com `claude --agent coordinator` e
autorize o escopo, como no [bootstrap](../bootstrap.md). Para rodar todos os
papéis no mesmo motor, os subagentes dele bastam. Use os comandos abaixo quando
quiser motores diferentes, por exemplo Claude implementando e Codex revisando:

```sh
orca orchestration run-create --objective "<KEY>: <objetivo>"

# Desenvolvedor, a partir da branch base
orca orchestration worker-start --agent claude --worktree new-child \
  --name <KEY>-dev --base-branch origin/<branch base> \
  --task-title "<KEY> dev" --spec "<brief do dev>"

# QA e Reviewer, em paralelo, cada um na própria worktree no SHA entregue
orca orchestration worker-start --agent claude --worktree new-child \
  --name <KEY>-qa --base-branch <SHA completo> \
  --task-title "<KEY> QA" --spec "<brief do QA>"
orca orchestration worker-start --agent codex --worktree new-child \
  --name <KEY>-review --base-branch <SHA completo> \
  --task-title "<KEY> review" --spec "<brief do reviewer>"
```

Os exemplos usam a continuação de linha do bash; no PowerShell, troque `\` por
um acento grave ou escreva em uma linha só.

O worker abre sem papel definido, então todo brief começa com ele:

```text
Assuma o papel <Desenvolvedor|QA|Reviewer> conforme ai-squad/roles/<papel>.md.
Leia antes ai-squad/workflow.md e ai-squad/runtime.json.
Card: <KEY> | Base: <ref> | SHA: <SHA completo, para QA e Reviewer>
Confirme que HEAD é esse SHA antes de medir. Entrega esperada: <...>
```

## Cuidados

- **Bloqueio de edição do QA e do Reviewer** vem do agente de
  `.claude/agents/` ou `.opencode/`. Um worker aberto só pelo brief não herda
  esse bloqueio; ali a regra é de instrução. O coordenador confere que o HEAD
  e a árvore do portão não mudaram.
- **Independência**: não reutilize o terminal do dev para QA ou review.
- **Capacidade**: o Orca não conhece `capacity` do `runtime.json`; quem
  respeita o teto é o coordenador.
- **Worktrees**: a remoção segue o §5 do workflow. Não use `worktree rm
  --force` com trabalho não publicado.

## Se você quer a tela em colunas

O quadro "Precisa de você / Trabalhando / Terminou" do Orca se chama **Agent
Dashboard** e, segundo a documentação dele em dezembro de 2026, não é mais
oferecido a quem ainda não o tinha ligado. Para uma tela de colunas, o
[Nimbalyst](https://github.com/nimbalyst/nimbalyst) tem um kanban de sessões,
também gratuito e no Windows, com OpenCode ainda em fase alpha.
