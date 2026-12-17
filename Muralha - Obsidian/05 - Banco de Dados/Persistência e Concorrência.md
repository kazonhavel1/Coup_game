---
title: Persistência e Concorrência
tags: [muralha, projeto]
---

# Persistência e Concorrência

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

## Proposta a validar

1. Definir a retenção em [[Decisões Pendentes]].
2. Gravar a sala com versão, fase, prazo, jogadores e baralho. Manter a associação de sessão separada da visão pública.
3. Aceitar a gravação apenas se a versão lida ainda for a atual. Publicar o resultado após confirmar a gravação.
4. Ao restaurar, conferir o prazo e impedir que dois servidores executem a mesma decisão automática.

**Aceite** · Duas ações concorrentes para a mesma decisão produzem um único resultado. Após reiniciar, cada cliente vê apenas suas cartas ocultas.
