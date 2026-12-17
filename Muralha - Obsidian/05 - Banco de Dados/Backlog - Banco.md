---
tags: [muralha, backlog]
---
# Backlog - Banco

[[Roadmap - Banco]] · [[Backlog|Backlog geral]]

Prioridades e ordem entre áreas em [[Fases de Desenvolvimento#Ordem de execução]]. As etapas propostas dependem das decisões registradas em [[Decisões Pendentes]].

## Validação

### BD1

- [ ] **P0 · Mapear o estado e a auditoria**

**Depende de** · Pode começar agora

Comparar `game.cjs` e `audit.cjs` com [[Modelo de Dados]]. Classificar mão, baralho, fase, prazo, identificadores e eventos por visibilidade e local de armazenamento.

**Libera** · [[Backlog - Backend#BE2|BE2]] · [[Backlog - Banco#BD2|BD2]] · [[Backlog - Banco#BD3|BD3]]

### BD2

- [ ] **P0 · Conferir a gravação da partida**

**Depende de** · [[Backlog - Banco#BD1|BD1]] · [[Backlog - Backend#BE1|BE1]]

Em uma base de teste, concluir uma partida e iniciar revanche. Conferir uma sessão, partidas distintas, participantes por assento e eventos sem repetição de `(session_id, seq)`.

**Libera** · [[Backlog - Banco#BD4|BD4]]

### BD3

- [ ] **P0 · Verificar descarte e retenção**

**Depende de** · [[Backlog - Banco#BD1|BD1]] · [[Backlog - Rede#RE2|RE2]]

Sair com o último humano e tentar usar o código antigo. Confirmar remoção da sala em memória e conferir o fechamento da sessão na auditoria da mesma instância.

**Libera** · [[Backlog - Rede#RE4|RE4]] · [[Backlog - Banco#BD5|BD5]]

### BD4

- [ ] **P1 · Validar a configuração publicada**

**Depende de** · [[Backlog - Banco#BD2|BD2]]

Identificar se o ambiente usa Turso ou arquivo temporário e conferir o aviso da interface. Registrar o modo sem credenciais. Simular falha de gravação em teste e verificar o aviso.

**Libera** · [[Backlog - Banco#BD5|BD5]]

## Retomada proposta

### BD5

- [ ] **P2 · Decidir o escopo da persistência**

**Depende de** · [[Backlog - Banco#BD3|BD3]] · [[Backlog - Banco#BD4|BD4]] · [[Backlog - Rede#RE4|RE4]]

Registrar em [[Decisões Pendentes]] se haverá recuperação após reinício, prazo de retenção e necessidade de múltiplas instâncias. Avançar somente com decisão favorável.

**Libera** · [[Backlog - Banco#BD6|BD6]]

## Persistência proposta

### BD6

- [ ] **P3 · Salvar uma versão recuperável**

**Depende de** · [[Backlog - Banco#BD5|BD5]] · [[Backlog - Backend#BE5|BE5]]

Separar o estado recuperável da auditoria. Gravar baralho, mãos, turno, prazo, assentos e versão. Ler de volta uma sala de teste e comparar os campos sem expor dados privados ao cliente.

**Libera** · [[Backlog - Banco#BD7|BD7]]

### BD7

- [ ] **P3 · Testar gravações simultâneas**

**Depende de** · [[Backlog - Banco#BD6|BD6]]

Tentar duas atualizações condicionadas à mesma versão. Exigir uma confirmação e um conflito. Recarregar o estado e conferir que só a alteração vencedora foi aplicada.

**Libera** · [[Backlog - Backend#BE7|BE7]]

