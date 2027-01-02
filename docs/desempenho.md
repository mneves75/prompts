# Medições de desempenho

O projeto começou sem código ou histórico. A referência é a primeira versão funcional que passou no fluxo completo, com os mesmos 30 modelos. O Acervo tem outro conteúdo e não foi usado como denominador. Não se demonstrou ganho de 100 vezes, redução de 50% nas linhas de código ou aceleração de 100 vezes dos testes.

## Condições e alcance

Chrome real em executor Linux da CI. Uma página, perfil limpo a cada visita, cache desativado, latência de 150 ms, download de 200.000 B/s e upload de 93.750 B/s. Servidor de teste em loopback com Brotli. Três execuções por largura e mediana por métrica. Entrada fixa de busca, abertura, preenchimento, retorno e favorito. O evento de prontidão é o fim de DOMContentLoaded. A busca mede duas chamadas de requestAnimationFrame depois da entrada. Não equivale ao INP de uma população real.

As respostas usam encodedDataLength do Chrome. A parte enviada estima linha de requisição e cabeçalhos HTTP/1.1. Não inclui negociação TLS, DNS ou retransmissões. São seis requisições por visita. A medição não descreve a infraestrutura de produção.

| Mediana | Antes 390 | 57eff85 em 390 | Antes 1440 | 57eff85 em 1440 |
| --- | ---: | ---: | ---: | ---: |
| Recebidos em bytes | 54.433 | 22.565 | 54.433 | 22.565 |
| Enviados estimados em bytes | 3.631 | 3.631 | 3.631 | 3.631 |
| Primeiro byte em ms | 152 | 153 | 152 | 153 |
| Primeira pintura em ms | 388 | 396 | 376 | 392 |
| Maior pintura em ms | 568 | 476 | 548 | 556 |
| Prontidão em ms | 620 | 442 | 612 | 432 |
| Busca em ms | 10 | 14 | 11 | 4 |

A parcela recebida caiu 58,5%. A estimativa total caiu 54,9%, de 58.064 para 26.196 bytes. As primeiras pinturas e a busca móvel não melhoraram nesta amostra. Os tempos curtos variaram e não sustentam alegações sobre todas as conexões. A CI usa dependências em cache, ações fixadas e cancelamento de execuções obsoletas. A varredura dos links é a etapa mais cara.

## Experimentos

| Revisão | Decisão | Recebidos |
| --- | --- | ---: |
| [e66455a](https://github.com/mneves75/prompts/actions/runs/53200471042) | Referência com o componente de busca completo | 54.433 B |
| [a2fad99](https://github.com/mneves75/prompts/actions/runs/53200610665) | Manter minificação e reserva de espaço | 41.575 B |
| [30fd540](https://github.com/mneves75/prompts/actions/runs/53200891139) | Campo nativo e classificação do UI SDK. A busca normaliza cada registro uma vez. Reverter a ordem que escondia itens pessoais na segunda página. | 22.296 B |
| [17d0a48](https://github.com/mneves75/prompts/actions/runs/53201061494) | Margens seguras e alvos de toque. Aumento aceito por acessibilidade | 22.397 B |
| [57eff85](https://github.com/mneves75/prompts/actions/runs/53201299511) | Contraste, foco e confirmação. Aumento aceito por legibilidade | 22.565 B |
| [d6f40ec](https://github.com/mneves75/prompts/actions/runs/53205332779) | Remoção da legenda e do ícone no destaque. Sombras neutras nos dois temas | 22.443 B |

Na revisão visual d6f40ec, as seis cargas receberam 22.443 bytes cada. Somando os 3.631 bytes estimados de envio, o total foi de 26.074 bytes, queda de 55,1% em relação à referência. A mediana de prontidão foi de 436 ms em 390 px e 427 ms em 1440 px. O ensaio de links em paralelo levou 26 segundos na [CI do primeiro merge](https://github.com/mneves75/prompts/actions/runs/53202789615).

## Estabilidade e uso

- O ícone de busca alterava a posição do campo. O espaço de 19 px existe antes do JavaScript. A marca tem dimensões explícitas e a ilustração decora uma região dimensionada pelo texto.
- O título de categorias descia ao preencher a navegação. Os grupos vazios reservam a altura das opções. As contagens usam algarismos tabulares.
- O seletor de ordem mudava de largura. O contêiner do ícone agora fica fora do fluxo desde o primeiro desenho. O subtítulo repetido do destaque saiu da primeira posição da grade.
- A busca usa fonte de 16 px nas larguras móveis. Os controles de toque verificados têm no mínimo 44 px. Há foco no cartão inteiro, indicação de cópia e suporte a movimento reduzido.
- Na referência, cada carga registrou um movimento. O valor observado foi 0,00277 no desktop e 0,00079 no celular, neste último marcado como entrada recente. Na última medição não houve eventos em seis cargas com interação nem em 60 aberturas diretas. Não houve transbordamento nos 35 estados verificados.

Veja as [medições por execução](medicoes.json) ou use os comandos do README. As capturas e o JSON da CI ficam disponíveis por cinco dias. Não houve ensaio em telefone físico nem medição do domínio em produção.

Na [execução de referência para a CI](https://github.com/mneves75/prompts/actions/runs/53201299511), abrir os links levou 50 segundos. Esse ensaio agora usa dois contextos isolados de Chrome em paralelo, um por largura. A sequência dos modelos, as verificações, a rede simulada e o tempo de observação permanecem iguais. A medição de desempenho continua em série, antes do ensaio de links.

## GitHub Pages e revisão do catálogo

Na [execução da versão 1.0.1](https://github.com/mneves75/prompts/actions/runs/53240213216), com os modelos revisados e o prefixo `/prompts/`, o servidor de teste entregou 22.446 bytes por carga. O navegador enviou aproximadamente 3.679 bytes. As medianas de DOMContentLoaded foram 442 ms em 390 px e 433 ms em 1440 px. Os 60 acessos diretos aos modelos não registraram deslocamentos. O conteúdo e o caminho mudaram desde o ensaio anterior. Esses números descrevem a nova referência local da CI.
