---
tags: [muralha, roadmap]
---
# Roadmap - Banco

[[00 - Início]] · [[Backlog - Banco]] · [[Fases de Desenvolvimento]]

## Entregue

As salas ficam em memória por instância. Ainda não há banco compartilhado.

## 1 · Verificar a auditoria e o descarte das salas

**Próxima entrega** · Registrar os resultados em [[Backlog#Registro de validação]].

- [[Backlog - Banco#BD1|BD1]] · Mapear o estado e a auditoria
- [[Backlog - Banco#BD2|BD2]] · Conferir a gravação da partida
- [[Backlog - Banco#BD3|BD3]] · Verificar descarte e retenção
- [[Backlog - Banco#BD4|BD4]] · Validar a configuração publicada

**Dependências externas à etapa** · [[Backlog - Backend#BE1|BE1]] · [[Backlog - Rede#RE2|RE2]]


## 2 · Decidir quais dados precisam sobreviver

**Proposta** · A implementação depende da aprovação da retomada em [[Backlog - Rede#RE4|RE4]].

- [[Backlog - Banco#BD5|BD5]] · Decidir o escopo da persistência

**Dependências externas à etapa** · [[Backlog - Banco#BD3|BD3]] · [[Backlog - Banco#BD4|BD4]] · [[Backlog - Rede#RE4|RE4]]


## 3 · Persistir o estado com controle de versão

**Proposta** · Requer aprovação da persistência em [[Backlog - Banco#BD5|BD5]].

- [[Backlog - Banco#BD6|BD6]] · Salvar uma versão recuperável
- [[Backlog - Banco#BD7|BD7]] · Testar gravações simultâneas

**Dependências externas à etapa** · [[Backlog - Banco#BD5|BD5]] · [[Backlog - Backend#BE5|BE5]]


## Referências

[[Modelo de Dados]] · [[Persistência e Concorrência]]