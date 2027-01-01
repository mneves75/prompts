# Operação, segurança e custos

## Publicação

O alvo é um Worker de arquivos estáticos chamado `prompts-conhecendoia`, exclusivamente em `prompts.conhecendoia.com.br`. A configuração desliga `workers.dev`, previews e gatilhos. Não existem ambientes auxiliares no projeto. O repositório público não tem segredo de deploy e nenhum evento do Git publica o site.

1. Conferir conta, zona e host livre no painel autenticado. Nunca aceitar a substituição de um registro existente sem identificar seu dono e aprovar a troca. Verificar o escopo do token e do usuário. Uma resposta 403 não prova ausência de um recurso.
2. Na revisão autorizada e limpa, rodar `npm ci --ignore-scripts`, `npm test`, `npm run formal`, `node scripts/stress.mjs` e `npm run bench`. Comparar a versão e o SHA em `dist/version.json` com o Git. Um build local com edição pendente não é candidato.
3. Validar `node_modules/.bin/cf deploy dist --dry-run --provision=false`. O argumento de diretório seleciona [deploy estático](https://developers.cloudflare.com/cf/projects/). Nunca enviar a raiz do repositório. Registrar a versão ativa anterior e guardar seu pacote até a aceitação.
4. Após autorização do candidato, credencial válida e parecer de segurança favorável, executar `node_modules/.bin/cf deploy dist --provision=false` na conta confirmada. Não forçar substituição. Verificar o identificador da versão na API, o JSON do domínio real, o HTTPS, a CSP, a página principal, uma rota inexistente e a cópia de um modelo no navegador.
5. Se a prova falhar, interromper a promoção. Voltar à versão anterior aprovada do mesmo Worker. No primeiro lançamento, retirar somente o novo vínculo público com autorização. Não apagar dados ou alterar serviços alheios. Não há banco, cron, fila ou preview de staging neste projeto.

## Cobertura da análise

| Superfície | Controle e limite |
| --- | --- |
| Privacidade e LGPD | [Informações de tratamento](../SECURITY.md) e painel no aplicativo. Usuários controlam os arquivos. Retenção de logs de acesso, termos da hospedagem e eventuais solicitações ao controlador exigem verificação operacional própria. Sem certificação de conformidade. |
| Banco, sessão e permissões | IndexedDB por origem e perfil. Sem conta, cookie, papel de administrador no app, IDOR remoto ou login. MFA, revisão de acesso e recuperação são controles dos provedores de código e hospedagem. |
| HTTP e cache | CSP sem código inline, isolamento de origem, sem enquadramento, CORS liberado por padrão removido, sem referenciador, revalidação de arquivos e HSTS sobre HTTPS. O servidor local não substitui uma medição de borda. |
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

Orçamento de projeto para o caminho público atual, sem código dinâmico, é zero chamadas de modelo, banco ou Worker por visita. A [regra de preço de ativos estáticos](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) não cobre domínio, outros serviços da conta ou futuras funções. Não se justifica limitar requisições por pessoa nem registrar identificadores para um diretório de arquivos públicos. Não há cliente HTTP na aplicação para retentar, aguardar timeout ou abrir circuito. Na CI, o download externo tem limite de tempo, duas retentativas e verificação de integridade.

Antes de habilitar alertas, estabelecer uma janela de referência. Separar incidente acionável de aviso repetitivo, agrupar pelo mesmo serviço e suprimir duplicatas só depois de testar destino e recuperação. Verificar histórico e destinatário sem abrir mensagens pessoais. Os sinais, as regras e o recebimento reais dependem de acesso à conta correta.

Referências da revisão incluem [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/), [CSP](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [cabeçalhos de ativos da Cloudflare](https://developers.cloudflare.com/workers/static-assets/headers/) e [Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).
