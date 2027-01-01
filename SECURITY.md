# Segurança e privacidade

Reporte um problema pelo [canal privado de segurança](https://github.com/mneves75/prompts/security/advisories/new). Informe versão, navegador, impacto e passos mínimos com dados inventados. Não inclua chaves, backups pessoais ou capturas de terceiros. A manutenção é de responsabilidade do projeto Conhecendo IA.

## Limites de confiança

O site publica modelos e material estático. O navegador guarda prompts pessoais e favoritos no IndexedDB, a preferência visual no armazenamento local e a cópia do texto na área de transferência do sistema. Não existe conta, envio de prompts ao servidor, execução de HTML dos prompts ou chamada a um modelo. Apenas o identificador do modelo público vai no fragmento do link gerado. A hospedagem processa requisições HTTP, incluindo endereço de rede e metadados técnicos.

O perfil do navegador é o limite de isolamento. Outros usuários do perfil, extensões ou software com acesso ao dispositivo podem ler os dados. Os arquivos exportados não são cifrados. Evite informações sensíveis. Para apagar os dados locais, exclua os itens ou limpe os dados do site. Trate separadamente arquivos externos e histórico da área de transferência. A limpeza do navegador e o modo privado podem remover dados sem aviso.

O JSON é a cópia restaurável. A coleção suporta 500 registros pessoais, 2 MB UTF-8 no total, 12.000 caracteres por prompt e até 12 nomes de campo com 32 ocorrências. A importação lê um arquivo local limitado antes da decodificação, rejeita UTF-8 inválido, versões desconhecidas, referências órfãs e colisões. Uma única transação serializa leitura, validação e escrita. A notificação entre abas só atualiza a tela. Sem esse mecanismo o controle de conflitos continua no IndexedDB.

## Incidentes

- Em caso de chave exposta, o responsável deve revogar ou substituir a credencial no provedor, revogar sessões comprometidas, examinar os eventos de acesso, Workers e DNS no período afetado e confirmar versão e domínio. Usar MFA no provedor e tokens limitados à conta e zona. Nunca publicar chaves em mensagens, logs, arquivos de exemplo ou histórico.
- Em caso de dispositivo perdido, bloquear o aparelho, revogar sessões e verificar criptografia de disco e cópias de segurança. Não há remoção remota da coleção local por este aplicativo.
- Se houver suspeita de corrupção, preservar o backup original. Restaurar em um perfil limpo e comparar a quantidade, o conteúdo e os favoritos antes de alterar o original.
- Uma versão anterior deve respeitar a versão do formato local. Revogar a implantação não desfaz modificações no navegador. O primeiro lançamento não tem versão anterior própria.

## Verificação

Confira os [controles e limites](docs/operacao.md), rode os testes, confira a CSP no navegador e compare o arquivo de versão com o commit. A política em `src/_headers` deve continuar bloqueando conexões externas e enquadramento. A CI nunca usa credenciais de produção. Renove o contato em `security.txt` antes de dezembro de 2027.
