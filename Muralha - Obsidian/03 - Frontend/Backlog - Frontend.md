---
tags: [muralha, backlog]
---
# Backlog - Frontend

[[Roadmap - Frontend]] · [[Backlog|Backlog geral]]

Prioridades e ordem entre áreas em [[Fases de Desenvolvimento#Ordem de execução]]. As etapas propostas dependem das decisões registradas em [[Decisões Pendentes]].

## Validação

### FE1

- [ ] **P0 · Conferir a versão e o lobby**

**Depende de** · Pode começar agora

Comparar a publicação com [[Pendências]]. Conferir o aviso antes de iniciar como anfitrião e convidado. Registrar a versão testada ou apontar qual entrega está ausente.

**Libera** · [[Backlog - Frontend#FE2|FE2]] · [[Backlog - Frontend#FE3|FE3]]

### FE2

- [ ] **P0 · Testar a mesa responsiva**

**Depende de** · [[Backlog - Frontend#FE1|FE1]] · [[Backlog - Rede#RE2|RE2]]

Com dois e seis lugares, verificar 390, 1440, 1920 e 2560 px. Registrar as oito combinações. Cartas, botões e histórico devem permanecer acessíveis sem corte lateral.

**Libera** · Registro do resultado em [[Backlog]]

### FE3

- [ ] **P0 · Testar a ordem das animações**

**Depende de** · [[Backlog - Frontend#FE1|FE1]] · [[Backlog - Rede#RE2|RE2]]

Executar roubo, bloqueio e contestação. Conferir a ordem no histórico, uma animação por evento e a possibilidade de responder antes do prazo.

**Libera** · [[Backlog - Frontend#FE4|FE4]]

### FE4

- [ ] **P1 · Conferir acessibilidade e revanche**

**Depende de** · [[Backlog - Frontend#FE3|FE3]]

Ativar redução de movimento. Perder uma carta, ser eliminado, assistir ao fim e reiniciar. Confirmar controles disponíveis e ausência de efeitos da rodada anterior.

**Libera** · Registro do resultado em [[Backlog]]

## Retomada proposta

### FE5

- [ ] **P2 · Desenhar os estados de conexão**

**Depende de** · [[Backlog - Rede#RE4|RE4]]

Especificar em [[Integração com o frontend]] o texto e os controles para queda, espera, bot ativo, retorno e expiração. Indicar a saída para o menu se a sessão terminar.

**Libera** · [[Backlog - Frontend#FE6|FE6]]

### FE6

- [ ] **P2 · Integrar a retomada na tela**

**Depende de** · [[Backlog - Frontend#FE5|FE5]] · [[Backlog - Rede#RE5|RE5]]

Desativar ações durante a queda. Após receber o estado atualizado, exibir mão e relógio corretos e liberar ações só para o controlador autorizado.

**Libera** · [[Backlog - Frontend#FE7|FE7]]

## Persistência proposta

### FE7

- [ ] **P3 · Validar a recuperação publicada**

**Depende de** · [[Backlog - Frontend#FE6|FE6]] · [[Backlog - Rede#RE7|RE7]]

Repetir a queda no celular durante uma contestação e após reinício do servidor. Conferir histórico sem repetição, tempo restante e sigilo das mãos nos dois aparelhos.

**Libera** · Registro do resultado em [[Backlog]]

