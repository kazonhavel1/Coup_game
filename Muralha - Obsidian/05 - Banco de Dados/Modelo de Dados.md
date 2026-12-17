---
title: Modelo de Dados
tags: [muralha, projeto]
---

# Modelo de Dados

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

## Estado atual

`game.cjs` usa um `Map` por instância. O código identifica a sala. Não há banco compartilhado.

| Grupo | Dados | Visibilidade |
| --- | --- | --- |
| Sala | Código, fase, turno, versão `seq` e tesouro | Mesa |
| Participante | Nome, moedas, influência restante e cartas reveladas | Mesa |
| Mão | Cartas ainda ocultas | Somente o dono |
| Baralho | Ordem das próximas cartas | Servidor |

Quando o último humano sai, a sala é removida. [[Persistência e Concorrência]] descreve uma possível evolução.

## Auditoria de partidas

O arquivo `audit.cjs` grava sessões, partidas, participantes e eventos em SQLite local ou Turso conforme a configuração. Na Vercel sem URL remota, o arquivo padrão fica em armazenamento temporário. O histórico de auditoria não restaura uma sala ativa. Ver [[Backlog - Banco#BD2]] e [[Backlog - Banco#BD4]].
