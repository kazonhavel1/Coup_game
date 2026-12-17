---
title: ADR-001 - Autoridade do servidor
tags: [muralha, projeto]
---

# ADR-001 - Autoridade do servidor

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

**Estado** · Registro do comportamento atual.

## Contexto

Uma jogada pode chegar atrasada. Cada pessoa deve conhecer apenas a própria mão e as cartas públicas.

## Decisão observada

O servidor valida a decisão com `seq` e constrói uma visão por participante. O navegador apresenta o estado recebido.

## Consequências

A interface precisa esperar a resolução para mostrar o resultado. A retomada de uma partida exige recuperar o estado privado no servidor. Ver [[Visão Arquitetural]] e [[Modelo de Dados]].
