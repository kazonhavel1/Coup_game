---
tags: [muralha, backlog]
---
# Backlog - Backend

[[Roadmap - Backend]] · [[Backlog|Backlog geral]]

Prioridades e ordem entre áreas em [[Fases de Desenvolvimento#Ordem de execução]]. As etapas propostas dependem das decisões registradas em [[Decisões Pendentes]].

## Validação

### BE1

- [ ] **P0 · Executar a suíte local**

**Depende de** · Pode começar agora

Rodar `npm test` em `muralha/` e registrar revisão e saída. Confirmar entrada, bloqueio, contestação, eliminação e gravação da auditoria.

**Libera** · [[Backlog - Backend#BE2|BE2]] · [[Backlog - Backend#BE3|BE3]] · [[Backlog - Banco#BD2|BD2]]

### BE2

- [ ] **P0 · Verificar a visão de cada jogador**

**Depende de** · [[Backlog - Backend#BE1|BE1]] · [[Backlog - Banco#BD1|BD1]]

Comparar dois pacotes `state` antes e depois de perder influência. Cada cliente recebe só a própria mão e as cartas já reveladas dos demais.

**Libera** · Registro do resultado em [[Backlog]]

### BE3

- [ ] **P0 · Rejeitar jogadas repetidas**

**Depende de** · [[Backlog - Backend#BE1|BE1]]

Enviar duas vezes o mesmo `move` com o mesmo `seq` e repetir após a troca de turno. Conferir um único efeito nas moedas, no histórico e na vez.

**Libera** · [[Backlog - Backend#BE4|BE4]]

### BE4

- [ ] **P1 · Verificar a passagem para o bot**

**Depende de** · [[Backlog - Backend#BE3|BE3]] · [[Backlog - Rede#RE3|RE3]]

Desconectar durante uma decisão. Conferir que o prazo e o bot não resolvem a mesma ação duas vezes.

**Libera** · [[Backlog - Backend#BE5|BE5]]

## Retomada proposta

### BE5

- [ ] **P2 · Definir quem controla o assento**

**Depende de** · [[Backlog - Rede#RE4|RE4]] · [[Backlog - Backend#BE4|BE4]]

Especificar em [[Comandos da API]] os casos de sessão válida, expirada e já retomada. Definir em qual decisão o humano reassume e quando o cliente antigo perde acesso.

**Libera** · [[Backlog - Backend#BE6|BE6]] · [[Backlog - Banco#BD6|BD6]]

### BE6

- [ ] **P2 · Implementar a retomada em memória**

**Depende de** · [[Backlog - Backend#BE5|BE5]]

Validar o vínculo de sessão no servidor, invalidar o controle anterior e reenviar a visão privada atual. Recusar comandos do socket anterior mesmo com versão atual.

**Libera** · [[Backlog - Backend#BE7|BE7]] · [[Backlog - Rede#RE5|RE5]]

## Persistência proposta

### BE7

- [ ] **P3 · Restaurar a partida após reinício**

**Depende de** · [[Backlog - Backend#BE6|BE6]] · [[Backlog - Banco#BD7|BD7]]

Recarregar fase, mãos, versão e prazo. Simular prazo vencido e duas instâncias concorrentes. Apenas uma deve executar a decisão automática e publicar o resultado.

**Libera** · [[Backlog - Rede#RE7|RE7]]

