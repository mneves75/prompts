# Revisão da primeira versão

Base fbd9d59, versão examinada 16591ae. Duas leituras separadas confrontaram o plano, os limites de dados e o código. Executar em ordem, sem novas permissões de rede.

- Bloquear backup vazio por falha de leitura. Ler a transação no momento do download e recusar se falhar. Verificar com armazenamento indisponível e coleção intacta.
- Exportar Markdown inerte mesmo com quebras de linha e marcação no título. Normalizar CR, LF e CRLF e tratar o conteúdo como texto literal. Testar um arquivo vindo de outra pessoa.
- Permitir copiar o modelo após apagar todos os campos. Conferir que uma combinação parcial continua bloqueada. Reservar a âncora de acessibilidade para busca.
- Retirar a normalização do laço por termo. Comparar a busca com várias palavras repetidas e conteúdo longo em mesma máquina.
- Usar npm test, npm run formal e npm run bench para conferir a entrega. A busca e o armazenamento devem continuar locais. Sem histórico anterior a este repositório.
