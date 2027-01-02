# Prompts · Conhecendo IA

[Abrir a biblioteca](https://mneves75.github.io/prompts/)

Biblioteca aberta com 30 prompts em português, organizados em oito categorias. Busque por intenção, preencha os campos de um modelo e guarde suas versões neste navegador.

![Biblioteca de prompts no Chrome, com oito categorias, campo de busca e cartões de modelos](docs/biblioteca.png)

[Ver o tema escuro no celular](docs/celular.png)

Use textos fictícios ou informações agregadas. A coleção do navegador e os arquivos exportados ficam fora da publicação. O link de um modelo inclui apenas seu identificador público.

**Exemplo.** Pesquise `revisar publico`, abra **Revisar um texto**, informe o texto e o público, confira a prévia e use **Copiar prompt**. Para adaptar e reutilizar, escolha **Salvar como meu**. O ícone de cópia no cartão copia o modelo original. O link compartilha somente o modelo público.

## Recursos

- Busca por palavras em qualquer ordem, sem distinção de acentos. Use `/` ou `Ctrl/⌘ + K`. Alterne grade e lista no desktop, filtre por categoria e marque favoritos.
- Crie categorias ao digitar o nome no editor. Use campos como `{{tema}}` e `{{público}}`. Preencha todos para copiar uma resposta personalizada, ou deixe todos em branco para copiar o modelo.
- **Importar e exportar** gera um JSON restaurável, com favoritos, e um Markdown para leitura. A importação é cumulativa. Ao detectar versões diferentes do mesmo registro, cancela o lote.
- Sem conta ou IA embutida. O navegador não sincroniza a coleção. O histórico de cópia, os arquivos baixados e o perfil do navegador são acessíveis a quem usa o dispositivo. Exporte uma cópia antes de limpar os dados locais.

## Rodar localmente

Use Node.js 26, npm e Git. Não é necessário configurar conta de hospedagem nem arquivo de ambiente.

```sh
git clone https://github.com/mneves75/prompts.git
cd prompts
npm ci --ignore-scripts
npm run dev
```

Abra [127.0.0.1 na porta 4173](http://127.0.0.1:4173). O servidor é local e lê a saída de produção ao iniciar. Reinicie para aplicar edições. Um endereço ou perfil diferente usa outra coleção.

## Verificar

Os ensaios de interface usam Google Chrome instalado. Os modelos usam TLA-ts no lockfile e [everystate 0.4.14](https://github.com/mattzcarey/everystate/releases/tag/v0.4.14) no PATH.

| Comando | Evidência |
| --- | --- |
| `npm test` | TypeScript, build, testes de propriedades e fluxos reais em Chrome, incluindo duas abas, restauração e falhas de armazenamento |
| `npm run formal` | Modelos finitos de concorrência e integridade |
| `node scripts/stress.mjs` | Limites de entrada e transbordamento em cinco larguras |
| `node scripts/touch.mjs` | Navegação por toque, Escape, tema e movimento reduzido |
| `npm run bench` | Medianas de rede e renderização, eventos de deslocamento e capturas em `.scratch/` |
| `node scripts/links.mjs` | Links de modelos em duas larguras com cache desativado |
| `npm audit` e `npm audit signatures` | Avisos conhecidos e assinaturas das dependências instaladas |
| `node_modules/.bin/cf deploy dist --dry-run --provision=false` | Simulação opcional para Cloudflare. A produção usa GitHub Pages |

## Projeto

- [Como adicionar prompts e verificar licenças](docs/fontes.md)
- [Arquitetura, estados e invariantes](docs/arquitetura.md)
- [Medições e alterações visuais](docs/desempenho.md)
- [Privacidade e comunicação de vulnerabilidades](SECURITY.md)
- [Operação e publicação no GitHub Pages](docs/operacao.md)
- [Plano e critérios](docs/plano.md), [progresso](progress.md), [evidências](tests.json) e [histórico](CHANGELOG.md)

Código e ilustrações sob [MIT](LICENSE). Catálogo público sob [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). O módulo de classificação do UI SDK é distribuído sob Apache 2.0. Os dados criados no navegador pertencem a quem os criou.
