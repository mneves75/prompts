# Arquitetura e invariantes

```mermaid
flowchart LR
  Git[Modelos e código versionados] --> Build[TypeScript e esbuild]
  Build --> CDN[GitHub Pages]
  CDN -->|HTML, CSS, JS e SVG| UI[Navegador]
  UI <-->|Transação| DB[(IndexedDB)]
  DB --> Nova[Outra aba relê a coleção]
  UI -->|Ação explícita| Copia[Área de transferência]
  UI -->|Exportar| Arquivo[JSON ou Markdown]
  Arquivo -->|Só JSON validado| UI
```

A entrega pública é estática em `/prompts/`. Os arquivos usam URLs relativas e os testes usam o mesmo prefixo. O painel opera no documento, sem navegação para outro serviço. Só os identificadores públicos são compartilháveis como fragmentos de URL. A busca considera palavras em qualquer ordem e ignora acentos. A cópia rápida leva o modelo literal. O detalhe permite uma única passagem de substituição, sem interpretar o texto inserido como instrução de template. A página não executa o prompt.

## Estados observáveis

| Fluxo | Transições e guarda | O que refutaria a propriedade |
| --- | --- | --- |
| Navegação | Biblioteca, meus prompts ou favoritos. Uma categoria restringe a biblioteca. Busca, ordenação, grade/lista e paginação em 24 itens compõem a visualização. Limpar restaura a coleção escolhida. | Uma seleção de categoria oculta os itens da própria categoria. |
| Painel | Fechado → modelo → preenchimento parcial → completo. Limpar volta ao modelo. A cópia parcial é recusada. Se o navegador negar a escrita, oferece seleção manual. | Copiar inclui um campo pendente apesar de outros preenchidos. |
| Editor | Novo ou existente → alterado → gravando → concluído ou erro. Fechar com rascunho pede confirmação. O editor fica inerte durante a gravação. | Sucesso anunciado antes da confirmação ou descarte após uma escrita recusada. |
| Coleção | Vazia ou carregada → leitura em transação → comparação do conteúdo original → gravação ou aborto. A aba perdedora retém o rascunho. | Duas abas partem de A, uma salva B, a segunda sobrescreve B com C. |
| Favoritos | Ausente ↔ presente, por identificador. Remover um prompt pessoal também remove sua estrela. | Referência sem prompt após exclusão. |
| Backup | Seleção → limite → UTF-8 → estrutura → confirmação → mesclagem atômica. Repetições idênticas não duplicam. Um conflito cancela o lote. | O primeiro item fica salvo quando o segundo colide. |
| Disponibilidade | Armazenamento bloqueado mantém o catálogo público legível, comunica falha e bloqueia backup inválido. | Arquivo vazio anunciado como cópia bem-sucedida de dados inacessíveis. |

## Alcance da verificação

`npm run formal` roda [TLA-ts](https://tla-ts.com/llms.txt) e [everystate](https://github.com/mattzcarey/everystate). O primeiro modelo importa a regra de escrita de `src/policy.ts`. Usa um item, duas abas, ausência ou dois conteúdos possíveis e uma estrela. O segundo usa dois identificadores, conjuntos de favoritos e a imagem anterior da transação. Verifica preservação após falha, ausência de referência órfã e proteção contra gravação obsoleta.

A comparação é por conteúdo, não por contador de versões. Se A vira B e volta exatamente a A, uma gravação baseada em A pode passar. A transação é a unidade atômica assumida. O navegador exercita a implementação real com dois editores, recuperação e um perfil separado. A busca finita não prova progresso, compatibilidade de todos os navegadores, persistência após falha de disco, formatos futuros ou ausência de defeitos em todo o TypeScript.

## Quando mudar

Uma conta e um backend só se justificam se a recuperação manual não resolver a necessidade de uso em vários aparelhos. Antes de migrar, definir isolamento por usuário, MFA, conflitos, retenção e custos. Não há ganho demonstrado em usar um modelo generativo para validar backup, buscar, renderizar ou copiar um texto exato. Sugestão opcional de categorias poderia ser avaliada com um conjunto rotulado e consentimento. Não há inferência, chave de modelo ou gasto com tokens no aplicativo.
