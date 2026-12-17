---
title: Modelo de Dados
tags: [muralha, projeto]
---

# Modelo de Dados

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

## Estado atual

`game.cjs` usa um `Map` por instância. O código identifica a sala. A tabela live_rooms permite compartilhar o estado privado entre instâncias que usam o mesmo banco.

| Grupo | Dados | Visibilidade |
| --- | --- | --- |
| Sala | Código, fase, turno, versão `seq` e tesouro | Mesa |
| Participante | Nome, moedas, influência restante e cartas reveladas | Mesa |
| Mão | Cartas ainda ocultas | Somente o dono |
| Baralho | Ordem das próximas cartas | Servidor |

Quando todos caem, a sala aguarda o último prazo de retorno. Veja [[Persistência e Concorrência]].

## Auditoria de partidas

O arquivo `audit.cjs` grava sessões, partidas, participantes e eventos em SQLite local ou Turso conforme a configuração. Na Vercel sem URL remota, o arquivo padrão fica em armazenamento temporário. O histórico de auditoria não restaura uma sala ativa. Ver [[Backlog - Banco#BD2]] e [[Backlog - Banco#BD4]].

## Estado de retomada

A tabela live_rooms contém code, version, expires e state. O JSON privado inclui mãos, baralho, moedas, hashes dos tokens, fase e prazos. O evento state inclui apenas a visão individual. Ao encerrar, o servidor limpa a coluna state e mantém a auditoria.

## Horário da auditoria

O servidor usa `brasilia.cjs` para gravar datas de sessões, partidas e eventos em ISO 8601 com milissegundos e deslocamento de Brasília (`America/Sao_Paulo`). Registros anteriores em UTC foram preservados. Compare instantes com `julianday(at)` e use `seq` para ordenar eventos da mesma sessão. Os prazos de reconexão e de jogada continuam em milissegundos desde a época Unix.
