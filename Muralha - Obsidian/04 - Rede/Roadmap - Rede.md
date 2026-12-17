---
tags: [muralha, roadmap]
---
# Roadmap - Rede

[[00 - Início]] · [[Backlog - Rede]] · [[Fases de Desenvolvimento]]

## Entregue

O jogo usa Socket.IO em `/api/socket` e substitui jogadores desconectados por bots.

## 1 · Medir a conexão publicada e reproduzir quedas

**Próxima entrega** · Registrar os resultados em [[Backlog#Registro de validação]].

- [[Backlog - Rede#RE1|RE1]] · Conferir o canal de jogo
- [[Backlog - Rede#RE2|RE2]] · Validar entrada e sincronização
- [[Backlog - Rede#RE3|RE3]] · Medir duração e queda

**Dependências externas à etapa** · Nenhuma


## 2 · Definir e testar a retomada na mesma instância

**Proposta** · A implementação depende da aprovação da retomada em [[Backlog - Rede#RE4|RE4]].

- [[Backlog - Rede#RE4|RE4]] · Decidir a política de retomada
- [[Backlog - Rede#RE5|RE5]] · Implementar reconexão na mesma instância
- [[Backlog - Rede#RE6|RE6]] · Testar duas abas concorrentes

**Dependências externas à etapa** · [[Backlog - Rede#RE3|RE3]] · [[Backlog - Banco#BD3|BD3]] · [[Backlog - Backend#BE6|BE6]]


## 3 · Validar a troca de instância

**Proposta** · Requer aprovação da persistência em [[Backlog - Banco#BD5|BD5]].

- [[Backlog - Rede#RE7|RE7]] · Testar mudança de instância

**Dependências externas à etapa** · [[Backlog - Rede#RE6|RE6]] · [[Backlog - Backend#BE7|BE7]]


## Referências

[[Conexão e Sessões]] · [[Comandos da API]]