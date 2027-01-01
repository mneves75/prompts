# Plano de entrega

Resultado. Uma pessoa consegue achar por intenção, adaptar e copiar um prompt em português, guardar sua versão em uma categoria, reabrir e migrar de dispositivo sem entregar o conteúdo a terceiros. O acervo inicial tem licença aberta e cada entrada traz campos e critério de qualidade. Dados pessoais nunca devem entrar no catálogo, URL ou telemetria.

Pré-mortem em seis meses
- Confundir organização pessoal com galeria. O sinal é uma edição perdida após recarregar. Testar criação, edição, concorrência em duas abas e retorno após recarga.
- Tratar armazenamento local como backup. A limpeza do navegador pode apagar trabalho. Tornar a limitação visível, permitir exportação, restaurar transacionalmente e rejeitar arquivo inválido ou conflitante sem sobrescrever.
- Medir só uma tela ideal. Uma busca rara sem acento, um texto longo no celular, erro de gravação ou link falso derruba a confiança. Verificar conteúdo, falhas e deslocamentos por rota e interação em condições idênticas.

Plano
1. Confirmar origem, domínio, permissões e recursos existentes. Comparar UI real, contratos HTTP, docs primários, exemplos originais e licenças. Registrar o que é verificável e hipóteses em docs/ e progress.md.
2. Iniciar projeto novo com Git. Catálogo público em português por objetivo e categoria, arquivos versionados, créditos e licença. Busca tolerante a acentos, favoritos, variações com campos e prévia, link estável só do modelo público. Edição e categorias pessoais, exclusão confirmada, backup JSON validado. Evitar cadastro, inferência e backend enquanto não houver necessidade de sincronização.
3. HTML semântico, CSS e TypeScript, hospedagem Cloudflare Workers Static Assets, sem chamadas de terceiros. Proteger entradas, tamanhos, protocolo de importação, links, armazenamento e renderização. Definir limites de bytes, custo, observabilidade e rollback.
4. Especificar fluxos reais e invariantes. Rodar cccc, propriedades e controles negativos, everystate e TLA-ts com limites explícitos. Se o verificador indicar violação, mostrar os passos e pedir autorização antes de alterar o trecho atingido.
5. Em navegador real, medir uma primeira versão funcional e depois a versão otimizada com mesmo conteúdo, rede lenta, cache frio e larguras de celular e desktop. Medir bytes, tempos, CLS, eventos pós-interação e precisão do texto. Passes sequenciais de estresse, estabilidade, toque, movimento e acabamento. Objetivos de 100x e 50% só valem com base equivalente.
6. Revisar documentação e implementação, dependências, privacidade, segurança, CI e código desnecessário. Checar suíte completa e comportamento negativo no candidato exato. Atualizar versão, changelog e instruções.
7. Verificar PR, merge, tag e produção conforme escopo autorizado. Validar domínio, versão e SHA, cabeçalhos, rota inválida, fluxos e ausência de staging ativo. Registrar limites e evidência.

Alternativa descartada inicialmente. Uma API com contas e banco permitiria sincronização automática. Acrescentaria tratamento de conteúdo privado e operação contínua sem requisito explícito. Rever se a portabilidade de arquivos se mostrar insuficiente. Veredito inicial. Executar primeiro um ciclo com salvamento, perda de conexão, exportação e restauração.

Decisões após a consulta
- Armazenar coleção pessoal em IndexedDB, usando revisão dentro da transação de escrita e BroadcastChannel para atualizar as outras abas. Não substituir edição concorrente. O backup é versionado, com validação integral e mesclagem sem sobrescrita. Exportar também em Markdown.
- Conteúdo autoral ou derivado de fonte com permissão verificada. Marcar procedência e separar licença dos prompts e do software. Implementar atalho de busca, duplicação e variáveis. Adiar recursos específicos de fornecedor e sincronização automática por falta de demanda demonstrada.
- Manter a verificação formal, medições e entrega Cloudflare solicitadas expressamente no pedido completo, omitido da consulta privada. Construir saída estática portátil. Não fabricar histórico para um projeto novo.
- Critérios de aceitação. Uma tarefa completa no celular e no desktop com cópia idêntica ao texto da prévia, recuperação em outro perfil, entrada inválida que não altera dados, duas abas sem perda silenciosa, zero chamadas externas do aplicativo, rota inexistente 404 e identificação do artefato. Medir as regressões em vez de inferi-las.
