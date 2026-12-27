# Configuração GPT / Codex — ai-multi-task

Papéis da esteira multiagente para GPT/Codex.

| Arquivo | Papel |
|---|---|
| [config.json](config.json) | Provider (OpenAI ou Freellmapi), modelo por papel, sandbox |
| [codex.md](codex.md) | Instruções de boot para o Codex CLI |

## Uso com Codex CLI

```bash
export OPENAI_API_KEY=...        # ou FREELLMAPI_API_KEY para o provider freellmapi
codex --config-file .gpt/config.json
```

O Codex lê também o [`AGENTS.md`](../AGENTS.md) da raiz, que aponta para os
contratos completos em [`../ai-squad/`](../ai-squad/). Estes arquivos não
duplicam regras.
