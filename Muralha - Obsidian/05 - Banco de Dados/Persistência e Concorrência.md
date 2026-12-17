---
title: Persistência e Concorrência
tags: [muralha, projeto]
---

# Persistência e Concorrência

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

## Implementação local

Os comandos entram em fila por sala. O mesmo lote grava o estado privado e os registros de auditoria. A gravação depende da versão anterior. Se houver conflito, o servidor recarrega a sala e verifica novamente a decisão. O número seq impede reaplicar uma jogada antiga. Instâncias com Turso e clientes ativos verificam mudanças a cada 800 ms.

A recuperação mantém a fase atual, inclusive a ação a concluir após perder influência e quantas cartas devolver. Estados órfãos expiram após 24 horas sem gravação e são limpos na criação de novas salas. Consulte [[Conexão e Sessões]].
