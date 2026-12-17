---
tags: [muralha, roadmap]
---
# Roadmap - Backend

[[00 - Início]] · [[Backlog - Backend]] · [[Fases de Desenvolvimento]]

## Entregue

O servidor controla fases, prazos e decisões dos bots.

## 1 · Validar o motor e o sigilo das mãos

**Próxima entrega** · Registrar os resultados em [[Backlog#Registro de validação]].

- [[Backlog - Backend#BE1|BE1]] · Executar a suíte local
- [[Backlog - Backend#BE2|BE2]] · Verificar a visão de cada jogador
- [[Backlog - Backend#BE3|BE3]] · Rejeitar jogadas repetidas
- [[Backlog - Backend#BE4|BE4]] · Verificar a passagem para o bot

**Dependências externas à etapa** · [[Backlog - Banco#BD1|BD1]] · [[Backlog - Rede#RE3|RE3]]


## 2 · Definir a troca de controle entre bot e jogador

**Proposta** · A implementação depende da aprovação da retomada em [[Backlog - Rede#RE4|RE4]].

- [[Backlog - Backend#BE5|BE5]] · Definir quem controla o assento
- [[Backlog - Backend#BE6|BE6]] · Implementar a retomada em memória

**Dependências externas à etapa** · [[Backlog - Rede#RE4|RE4]] · [[Backlog - Backend#BE4|BE4]]


## 3 · Restaurar o turno sem duplicar ações

**Proposta** · Requer aprovação da persistência em [[Backlog - Banco#BD5|BD5]].

- [[Backlog - Backend#BE7|BE7]] · Restaurar a partida após reinício

**Dependências externas à etapa** · [[Backlog - Backend#BE6|BE6]] · [[Backlog - Banco#BD7|BD7]]


## Referências

[[Visão Arquitetural]] · [[Motor da Partida]]