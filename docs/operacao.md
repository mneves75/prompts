# Operação, segurança e custos

## Publicação

A produção é [GitHub Pages](https://mneves75.github.io/prompts/), no repositório público mneves75/prompts, com HTTPS obrigatório. A publicação usa [GitHub Actions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) e dispensa credenciais da Cloudflare. A configuração do Worker permanece como opção para quem hospedar uma cópia. Não há staging, cron ou banco remoto neste projeto.

1. Confira a origem e o SHA da main. O PR e o push em main executam as verificações sem publicar. Revise os dois arquivos do catálogo, incluindo os textos livres. Os padrões de e-mail, telefone, CPF e campos de identificação cobrem apenas casos reconhecíveis. Nada deve depender de conversas reais, contatos, extratos individuais ou dados de clientes.
2. Antes de cada publicação, verifique a árvore aprovada e o pacote da CI. Os ensaios em Chrome usam o caminho /prompts/ com dados de teste. A área de transferência deve receber a prévia literal ou somente o link do modelo público. A restauração inválida deve manter a coleção inalterada.
3. Em Actions, selecione Verificar, Run workflow, main. Informe o SHA completo autorizado no campo commit. Pela CLI, use `gh workflow run ci.yml --ref main -f commit="$(git rev-parse HEAD)"` somente na revisão autorizada. Uma divergência de SHA pula a publicação. Confira o estado do job publish mesmo quando a execução termina verde.
4. O job de verificação tem somente leitura. Após a suíte completa, apenas dist entra no pacote de Pages. O job de publicação usa o ambiente github-pages, com pages:write e id-token:write. Não publique arquivos do navegador nem backups.
5. Confira [version.json](https://mneves75.github.io/prompts/version.json), os bytes dos arquivos, os 30 modelos, o HTTPS e o 404 de uma rota inexistente. Teste também abrir e copiar um modelo preenchido. Uma resposta HTTP 200 sem o JSON esperado não comprova a versão.
6. Para reverter, restaure o conteúdo anterior por PR e execute o fluxo com a nova revisão autorizada. Guarde o pacote anterior até a aceitação. No primeiro lançamento, suspenda a publicação somente com autorização. A reversão não restaura a coleção do navegador.

## Cobertura da análise

| Superfície | Controle e limite |
| --- | --- |
| Privacidade e LGPD | [Informações de tratamento](../SECURITY.md) e painel no aplicativo. Usuários controlam os arquivos. Retenção de logs de acesso, termos da hospedagem e eventuais solicitações ao controlador exigem verificação operacional própria. Sem certificação de conformidade. |
| Banco, sessão e permissões | IndexedDB por origem e perfil. Sem conta, cookie, papel de administrador no app, IDOR remoto ou login. MFA, revisão de acesso e recuperação são controles dos provedores de código e hospedagem. |
| HTTP e cache | CSP e no-referrer por meta no HTML. O provedor controla os cabeçalhos HTTP, o cache e o CORS de arquivos públicos. O servidor de testes também aplica _headers. O Pages não aplica esse arquivo. Não há API com credenciais. |
| Entradas e injeção | Texto tratado como dados via DOM, validação estrutural, JSON limitado e exportação literal. Não há SQL, upload remoto, URL buscada no servidor, execução de conteúdo, webhook ou callback de pagamento. Sem necessidade de HMAC, anti-replay ou proxy. |
| Escritas e resiliência | Uma coleção versionada em uma chave, até 2 MB, sem N+1. Por escrita há uma leitura e uma regravação da coleção. O custo é linear. Se o limite crescer, medir e separar em registros indexados. Backup independente para troca de dispositivo. |
| Memória e CPU | Busca normalizada por registro em cache fraco, 24 cartões por lote, sem imagens de rede de terceiros. Leitura de arquivo delimitada antes da alocação. URLs de download revogadas após 10 segundos. O limite atual dispensa processamento em fluxo. |
| Dependências | Lockfile, versões diretas exatas, instalação sem scripts, CI com permissões de leitura e ações por SHA. A versão de ws está fixada em 8.23.4 para corrigir os avisos transitivos de Miniflare. Auditar com npm audit e npm audit signatures. |
| Credenciais | Sem chaves de aplicação, .env, token público ou segredo no pacote. Inspecionar Git e dist com Gitleaks, saída redigida. Aplicar o procedimento de incidente em SECURITY.md se uma credencial circular fora do canal apropriado. |

## Sinais e resposta

O navegador não coleta telemetria de usuário. Não há APM instalado. A fonte para a operação é a análise agregada do provedor e um teste sintético de versão. Não registrar corpo de prompts, consultas, conteúdo importado, IP em logs da aplicação ou área de transferência.

| Sinal | Medida recomendada | Ação se falhar |
| --- | --- | --- |
| Latência | Percentil 95 do documento por região e LCP em ensaio frio | Conferir cache, bytes, recursos críticos e origem |
| Tráfego | Requisições e bytes por rota e intervalo | Separar robôs de acessos humanos antes de restringir |
| Erros | Taxa de 5xx e falha ao validar versão e tipo de conteúdo | Comparar implantação ativa e pacote e avaliar reversão |
| Saturação | Percentual de solicitações dinâmicas, CPU e cobrança inesperada | Investigar mudança de roteamento ou adição de código servidor |

Orçamento de projeto para o caminho público atual, sem código dinâmico, é zero chamadas de modelo, banco ou Worker por visita. Acompanhe os [limites do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) antes de ampliar a distribuição. Não se justifica limitar requisições por pessoa nem registrar identificadores para um diretório de arquivos públicos. Não há cliente HTTP na aplicação para retentar, aguardar timeout ou abrir circuito. Na CI, o download externo tem limite de tempo, duas retentativas e verificação de integridade.

Antes de habilitar alertas, estabelecer uma janela de referência. Separar incidente acionável de aviso repetitivo, agrupar pelo mesmo serviço e suprimir duplicatas só depois de testar destino e recuperação. Verificar histórico e destinatário sem abrir mensagens pessoais. Os sinais, as regras e o recebimento reais dependem de acesso à conta correta.

Referências da revisão incluem [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/), [CSP](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [limites de frame-ancestors no HTML](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors) e [Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).
