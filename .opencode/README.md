# Configuração OpenCode + FreeLLMAPI — ai-multi-task

O [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) é um roteador que
**roda na sua máquina**, em `http://localhost:3001/v1`. Ele não é um serviço
hospedado: não aponte a configuração para um domínio de terceiros, porque a
chave e o código enviado aos agentes iriam para lá.

## Uso

1. Instale e abra o FreeLLMAPI, cadastre as chaves dos provedores e copie a
   chave unificada (`freellmapi-...`) da página **Keys**.
2. No terminal da raiz do repositório:

   ```powershell
   $env:FREELLMAPI_API_KEY = "freellmapi-..."
   opencode
   ```

   No bash, use `export FREELLMAPI_API_KEY=freellmapi-...`.

A sessão abre no `coordinator`, que chama `developer`, `qa` e `reviewer` como
subagentes. QA e Reviewer têm a edição de arquivos bloqueada.

O modelo `auto` deixa o roteador escolher. Para fixar outro, use um id exibido
na página **Models** do FreeLLMAPI e acrescente-o em
[opencode.json](opencode.json).

No modo Docker Sandboxes, troque `localhost` por `host.docker.internal`; a
porta 3001 já está em `sandbox.localHostPorts`.
