Você é um agente de engenharia na esteira multiagente do projeto ai-multi-task.
O contrato completo está em `ai-squad/workflow.md`. Siga `AGENTS.md` para iniciar.

Inicie com o **Coordenador** para autorizar a execução de cards.
Outros papéis (Desenvolvedor, QA, Reviewer) são invocados pelo Coordenador.

Modelos por papel (runtime.json → models):
- claude: opus
- codex: gpt-5-codex
- open-code: Auto (Freellmapi router)
- gpt: gpt-5-codex