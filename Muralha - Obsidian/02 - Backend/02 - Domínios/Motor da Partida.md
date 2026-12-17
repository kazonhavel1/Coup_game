---
title: Motor da Partida
tags: [muralha, projeto]
---

# Motor da Partida

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

O anfitrião inicia a rodada. O motor completa vagas, distribui cartas e controla quem pode responder. Antes de aplicar uma decisão, confira o autor, a fase, o alvo e a versão da sala.

![[Arquitetura#Eventos e fases]]

[[Regras Gerais]] · [[Cenários de Aceitação]]

## Troca do Embaixador

O servidor envia a mão ampliada apenas ao dono. A contagem pública continua igual a duas influências menos as perdas. O primeiro comando devolve uma carta e mantém a fase de troca. O segundo encerra o turno. O histórico registra a troca sem identificar as cartas devolvidas. Veja [[Mesa e resumo do turno]].
