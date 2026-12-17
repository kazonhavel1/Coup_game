---
title: Conexão e Sessões
tags: [muralha, projeto]
---

# Conexão e Sessões

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

## Rede local

Em `muralha/`, execute `npm ci` na primeira instalação e `npm start`. Abra `http://localhost:3000` no PC. No celular conectado à mesma rede, use o IPv4 do PC na porta 3000. Entre com o código antes do início.

## Hospedagem

Em Rede → WS do navegador, confira a resposta 101 em `/api/socket`. Teste a troca de `state` nos dois aparelhos.

A função tem duração configurada de até 300 segundos. Uma queda durante a partida entrega o assento a um bot. O jogador ainda não consegue retomá-lo. Veja [[Modelo de Dados]].
