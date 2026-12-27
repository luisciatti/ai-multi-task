# Projetos

Um arquivo de valores por projeto que usa a esteira. Cada projeto continua no
próprio repositório; aqui fica só o que preenche o `runtime.json` dele.

1. Copie [`../templates/project.json`](../templates/project.json) para
   `projects/<projeto>.json` e preencha. `null` deixa o valor pendente; comando
   que não se aplica recebe `"n/a"`. O significado de cada chave está na
   [tabela de placeholders](../ai-squad/README.md#placeholders-e-configuração).
2. Instale no repositório do projeto:

   ```bash
   node scripts/squad.mjs init ../meu-projeto --config projects/meu-projeto.json
   ```

3. Confira se não ficou nada pendente:

   ```bash
   node scripts/squad.mjs check ../meu-projeto --strict
   ```

O `init` lê nome, URL e branch base do próprio Git quando você não informa, e
nunca sobrescreve arquivo existente. Não coloque senha ou token nesses arquivos.
