---
tags: [muralha, backlog]
---
# Backlog - Rede

[[Roadmap - Rede]] · [[Backlog|Backlog geral]]

Prioridades e ordem entre áreas em [[Fases de Desenvolvimento#Ordem de execução]]. As etapas propostas dependem das decisões registradas em [[Decisões Pendentes]].

## Validação

### RE1

- [ ] **P0 · Conferir o canal de jogo**

**Depende de** · Pode começar agora

Abrir a publicação no PC e celular. Em Rede → WS, confirmar resposta 101 em `/api/socket` e recebimento de `state` ao criar ou entrar na sala.

**Libera** · [[Backlog - Rede#RE2|RE2]]

### RE2

- [ ] **P0 · Validar entrada e sincronização**

**Depende de** · [[Backlog - Rede#RE1|RE1]]

Entrar por código no segundo aparelho, iniciar e tentar uma terceira entrada. Confirmar recusa e comparar fase, jogador da vez e moedas nos clientes ativos.

**Libera** · [[Backlog - Frontend#FE2|FE2]] · [[Backlog - Frontend#FE3|FE3]] · [[Backlog - Rede#RE3|RE3]] · [[Backlog - Banco#BD3|BD3]]

### RE3

- [ ] **P0 · Medir duração e queda**

**Depende de** · [[Backlog - Rede#RE2|RE2]]

Jogar por mais de cinco minutos, registrar horário e motivo de eventuais quedas. Em uma rodada separada, cortar a conexão do convidado e confirmar a substituição por bot.

**Libera** · [[Backlog - Backend#BE4|BE4]] · [[Backlog - Rede#RE4|RE4]]

## Retomada proposta

### RE4

- [ ] **P2 · Decidir a política de retomada**

**Depende de** · [[Backlog - Rede#RE3|RE3]] · [[Backlog - Banco#BD3|BD3]]

Registrar em [[Decisões Pendentes]] se haverá retorno, por quanto tempo, em quais fases e o que acontece após a última saída. Se a proposta for recusada, encerrar as tarefas de retomada.

**Libera** · [[Backlog - Backend#BE5|BE5]] · [[Backlog - Frontend#FE5|FE5]] · [[Backlog - Rede#RE5|RE5]] · [[Backlog - Banco#BD5|BD5]]

### RE5

- [ ] **P2 · Implementar reconexão na mesma instância**

**Depende de** · [[Backlog - Rede#RE4|RE4]] · [[Backlog - Backend#BE6|BE6]]

Reabrir o canal com a sessão aprovada, aguardar novo `state` e descartar comandos antigos. Testar retorno dentro e fora do prazo.

**Libera** · [[Backlog - Frontend#FE6|FE6]] · [[Backlog - Rede#RE6|RE6]]

### RE6

- [ ] **P2 · Testar duas abas concorrentes**

**Depende de** · [[Backlog - Rede#RE5|RE5]]

Tentar recuperar o mesmo assento nas duas abas. Apenas uma pode jogar. A outra deve receber uma resposta clara e deixar de receber atualizações privadas.

**Libera** · [[Backlog - Rede#RE7|RE7]]

## Persistência proposta

### RE7

- [ ] **P3 · Testar mudança de instância**

**Depende de** · [[Backlog - Rede#RE6|RE6]] · [[Backlog - Backend#BE7|BE7]]

Interromper a instância original e reconectar em outra. Comparar versão, turno e prazo. Confirmar continuidade sem comandar o assento duas vezes.

**Libera** · [[Backlog - Frontend#FE7|FE7]]

