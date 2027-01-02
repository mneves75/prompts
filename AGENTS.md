# Trabalho neste repositório

- Mantenha a aplicação estática e em português brasileiro. Nunca envie prompts, consultas, rascunhos ou favoritos a serviços externos. Não inclua segredos, arquivos locais ou backups no Git.
- As entradas precisam de ID estável e licença explícita. Consulte [fontes](docs/fontes.md) e [invariantes](docs/arquitetura.md) antes de mudar o catálogo ou o formato de backup.
- Use Node 26, npm, Chrome e everystate 0.4.14. Instale com `npm ci --ignore-scripts`. Execute `npm test`, `npm run formal`, `node scripts/stress.mjs`, `node scripts/touch.mjs` e `npm run bench`. Com agent-test-lock disponível, use-o para builds, renderizações e suites. Preservar verificações negativas e dados sintéticos. Não criar testes isolados para complexidade cognitiva até cinco, exceto regex.
- Não renderize HTML vindo de prompt ou arquivo. Mantenha limites antes de analisar arquivos, confirmação explícita e uma transação para validar e gravar cada mudança. Uma falha ao ler nunca deve produzir um backup vazio.
- Confira os dois temas, teclado, movimento reduzido e larguras móveis e de desktop. Inspecione o JSON e as capturas de Chrome. A versão vem de package.json e o SHA de Git. O GitHub Pages usa o prefixo /prompts/. Só publique por execução manual com a revisão autorizada da main. Confira o conteúdo e o SHA no site. Consulte [operação](docs/operacao.md).
