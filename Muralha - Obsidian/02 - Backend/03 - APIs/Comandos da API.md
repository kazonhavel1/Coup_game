---
title: Comandos da API
tags: [muralha, projeto]
---

# Comandos da API

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

O jogo usa Socket.IO em `/api/socket`.

| Sentido | Evento | Efeito |
| --- | --- | --- |
| Cliente → servidor | `enter` | Criar sala ou entrar por código |
| Cliente → servidor | `start` | Iniciar a partida pelo anfitrião |
| Cliente → servidor | `move` | Enviar decisão com `seq` e alvo quando aplicável |
| Cliente → servidor | `leave` | Sair da sala |
| Servidor → cliente | `state` | Atualizar a visão individual |
| Servidor → cliente | `notice` | Informar o jogador |

[[Conexão e Sessões]] · [[Integração com o frontend]]

## Retorno e tempo de jogo

O evento privado ticket entrega o segredo do assento. O cliente envia resume ao reconectar. Se a reserva não existir, o servidor responde expired. Falhas de sincronização usam syncError. O estado informa serverNow, unlock, until, pauseUntil e o indicador away. O servidor bloqueia comandos durante a pausa e antes de unlock.
