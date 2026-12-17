---
title: Fases de Desenvolvimento
tags: [muralha, projeto]
---

# Fases de Desenvolvimento

[[00 - Início|Início]] · [[Backlog]]

| Fase | Estado | Critério de saída |
| --- | --- | --- |
| 1 · Partida online | Implementada | Da criação à revanche conforme [[Implementado]] |
| 2 · Interface | Implementada localmente | Quatro entregas de [[Pendências]] |
| 3 · Validar publicação | Próxima | Executar [[Backlog]] no endereço publicado e registrar resultados |
| 4 · Continuidade da partida | Proposta | Resolver [[Decisões Pendentes]] e testar recuperação sem duplicar ações |

[[Melhorias Futuras]]

## Ordem de execução

As prioridades são sugeridas. Dentro de cada grupo, execute primeiro os pré-requisitos. Tarefas na mesma linha podem avançar em paralelo. Cada tarefa pode começar assim que suas dependências diretas forem atendidas.

- **P0** · Conferir o funcionamento da versão atual.
- **P1** · Completar a validação de bot, acessibilidade e auditoria.
- **P2** · Decidir sobre a retomada e, se aprovada, recuperar o assento na mesma instância.
- **P3** · Recuperar a partida após reinício, somente se a persistência for aprovada.

| Rodada | Tarefas disponíveis |
| --- | --- |
| 1 | [[Backlog - Backend#BE1|BE1]] · [[Backlog - Frontend#FE1|FE1]] · [[Backlog - Rede#RE1|RE1]] · [[Backlog - Banco#BD1|BD1]] |
| 2 | [[Backlog - Backend#BE2|BE2]] · [[Backlog - Backend#BE3|BE3]] · [[Backlog - Rede#RE2|RE2]] · [[Backlog - Banco#BD2|BD2]] |
| 3 | [[Backlog - Frontend#FE2|FE2]] · [[Backlog - Frontend#FE3|FE3]] · [[Backlog - Rede#RE3|RE3]] · [[Backlog - Banco#BD3|BD3]] · [[Backlog - Banco#BD4|BD4]] |
| 4 | [[Backlog - Backend#BE4|BE4]] · [[Backlog - Frontend#FE4|FE4]] · [[Backlog - Rede#RE4|RE4]] |
| 5 | [[Backlog - Backend#BE5|BE5]] · [[Backlog - Frontend#FE5|FE5]] · [[Backlog - Banco#BD5|BD5]] |
| 6 | [[Backlog - Backend#BE6|BE6]] · [[Backlog - Banco#BD6|BD6]] |
| 7 | [[Backlog - Rede#RE5|RE5]] · [[Backlog - Banco#BD7|BD7]] |
| 8 | [[Backlog - Backend#BE7|BE7]] · [[Backlog - Frontend#FE6|FE6]] · [[Backlog - Rede#RE6|RE6]] |
| 9 | [[Backlog - Rede#RE7|RE7]] |
| 10 | [[Backlog - Frontend#FE7|FE7]] |

**Decisões** · [[Backlog - Rede#RE4|RE4]] define se o jogador poderá voltar. [[Backlog - Banco#BD5|BD5]] define se a partida sobreviverá à perda da instância. Se apenas a primeira proposta for aprovada, validar a retomada com [[Backlog - Rede#RE6|RE6]] e [[Backlog - Frontend#FE6|FE6]] e encerrar antes de P3.

## Planejamento por área

| Área | Referências | Planejamento |
| --- | --- | --- |
| Backend | [[Visão Arquitetural]] · [[Motor da Partida]] | [[Roadmap - Backend]] · [[Backlog - Backend]] |
| Frontend | [[Integração com o frontend]] · [[Pendências]] | [[Roadmap - Frontend]] · [[Backlog - Frontend]] |
| Rede | [[Conexão e Sessões]] · [[Comandos da API]] | [[Roadmap - Rede]] · [[Backlog - Rede]] |
| Banco | [[Modelo de Dados]] · [[Persistência e Concorrência]] | [[Roadmap - Banco]] · [[Backlog - Banco]] |
