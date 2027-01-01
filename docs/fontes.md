# Pesquisa e procedência

Consulta em 1º de janeiro de 2027. As observações separam o que cada fonte mostra da decisão de produto. Uma coleção grande não demonstra utilidade, originalidade ou precisão das saídas.

| Material primário | Observação e escolha |
| --- | --- |
| [Acervo de skills](https://acervo-skills.conhecendoia.com.br/) | A página v1.0.0 oferece 77 prompts, personalização, busca, ordenação e download offline. Aqui, a tarefa prioritária é encontrar, adaptar, guardar e restaurar a própria versão. Não houve migração do acervo nem ensaio comparativo com usuários. |
| [prompts.chat](https://prompts.chat/) e [dados](https://github.com/f/prompts.chat/blob/main/prompts.csv) | Busca e diversidade de tarefas. A [licença separa conteúdo CC0 do código](https://github.com/f/prompts.chat/blob/main/LICENSE). Selecionamos só cinco conceitos, reescritos em português com critérios observáveis. |
| [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) e [OpenAI](https://platform.openai.com/docs/guides/prompting) | Instruções específicas, contexto, modelos reutilizáveis e critérios de qualidade. Cada item tem uma tarefa, variáveis e uma forma de revisar a resposta. A qualidade em diferentes modelos ainda exige avaliação separada. |
| [Post de Colin McDonnell](https://x.com/colinhacks/status/2138983638352187605) e [Database Deslop](https://dbdeslop.com/) | O texto do post foi consultado por espelho público e confrontado com o site de destino. Aplicamos a ideia de verificar condições na mesma transação que grava. As recomendações de SQL não equivalem a garantias do IndexedDB. |
| [MDN sobre IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB) | Uma transação de leitura e escrita no mesmo armazenamento serializa o teste de conflito e a gravação. A resolução só ocorre após o evento de conclusão. |
| [Cloudflare Static Assets](https://developers.cloudflare.com/workers/static-assets/) e [preços](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) | Servir somente arquivos estáticos evita chamadas de código dinâmico. Reavaliar preços antes de adicionar funções. |
| [Chrome](https://developer.chrome.com/docs/modern-web-guidance), [Vercel](https://vercel.com/design/guidelines) e [Web Vitals](https://web.dev/articles/vitals) | HTML nativo, teclado, foco, tamanho reservado, zoom, rede fria e layout após ações. Medições de laboratório não estabelecem o percentil 75 em campo. |
| [Hillclimb](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/playbooks/hillclimb.md) | Congelar condições e comportamento, medir a mediana, registrar cada hipótese. O projeto é novo e o Acervo tem outro conteúdo. |

## Licenças e créditos

O código e as ilustrações originais estão sob [MIT](../LICENSE). Os textos dos arquivos de catálogo deste repositório são oferecidos sob [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Os dados de quem usa o site não fazem parte desses arquivos. O catálogo contém 24 textos originais em `src/catalogo.json` e o destaque original “Da ideia ao plano de ação” em `src/adaptados.json`. As outras cinco linhas deste último arquivo registram o nome do item de origem do prompts.chat no último campo.

| Adaptação | Referência no conjunto CC0 |
| --- | --- |
| Traduzir para o inglês | English Translator and Improver |
| Testar um argumento | Debater |
| Aprender por perguntas | Socratic Method |
| Criar uma campanha | Advertiser |
| Contar uma história curta | Storyteller |

Para adicionar um modelo, use um identificador estável, título, categoria, descrição do resultado e texto com campos como `{{assunto}}`. Confira licença, origem e uma entrada que deixe evidente quando a resposta do modelo estiver errada. Não envie conversas, chaves ou dados pessoais para o repositório.
