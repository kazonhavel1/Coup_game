---
title: Mesa e resumo do turno
date: 2026-12-16
tags: [muralha, frontend, regras]
---

# Mesa e resumo do turno

[[00 - Início]] · [[Integração com o frontend]] · [[Regras Gerais]] · [[Motor da Partida]]

## Consulta rápida

O botão **Resumo do turno** abre duas abas, **Personagens** e **Ações**, em uma janela com animação de carta virando. O jogador pode ampliar, reduzir, fechar pelo botão, tocar fora da carta ou pressionar Esc. A preferência de movimento reduzido desliga a animação. O rodapé aparece apenas durante a partida, com orientações da jogada atual e sem os avisos fixos de blefe e golpe obrigatório.

> [!important] A consulta não pausa a partida
> O contador continua visível. O rodapé acompanha a fase e indica as opções do jogador, inclusive blefes. A extorsão depende de haver um adversário com duas moedas. O painel de decisões verifica o alvo escolhido.

![[Implementado#Regras da variante atual]]

## Distribuição da mesa

A mão local fica embaixo. A ordem dos demais lugares segue os turnos no sentido horário. O participante eliminado continua no lugar de origem. Cartas secretas usam o verso e só as influências perdidas têm o retrato exposto.

| Pessoas | Topo | Laterais |
| --- | --- | --- |
| 2 | 1 | Nenhuma |
| 3 | 2 | Nenhuma |
| 4 | 1 | 1 de cada lado |
| 5 | 2 | 1 de cada lado |
| 6 | 3 | 1 de cada lado |

O centro mantém o tesouro e exibe cada aviso por 3,5 segundos, exceto a vitória. O histórico conserva os últimos 15 eventos e exibe a hora de Brasília em HH:mm:ss, independentemente do fuso do dispositivo. A data completa aparece ao passar o mouse. A mão local mostra o próprio nome e saldo. Decisões e histórico aparecem à direita em telas largas e abaixo da mesa em telas estreitas.

## Componentes e imagens

Os arquivos JSX ficam em `muralha/components/`. O Prettier cobre esses arquivos com `npm run format` e `npm run format:check`.

| Componentes | Função |
| --- | --- |
| Home, Lobby, PlayerList | Menu, código e preparação da sala |
| GameTable, PlayerSeat, PlayerHand | Assentos relativos, influências e mão privada |
| DecisionPanel, Stage, Chronicle | Ações, animações e histórico |
| Rules, TurnGuide | Regras em texto e consulta ilustrada |

As artes originais ficam em `Files/novas fotos/`. As cópias para publicação ficam em `muralha/public/art/`. O novo `logo.jpeg` substituiu o brasão anterior em `logo.jpg`, usado no cabeçalho e no ícone da aba. O guia vem de `Resumo de turno.jpeg` e usa `resumo.jpg`. A nova carta `resumo de turnos-acoes.jpeg` aparece na aba Ações como `acoes.jpg`. A mesa usa `mesa.jpg` e o verso usa `verso.jpg`. Os retratos são duque, capitao, assassino, condessa e embaixador em JPG.

## Conferência local

O teste com dois clientes passou pelas taxas, pela troca sem bônus, pelo pagamento do Assassino e pelo bloqueio da Condessa. No navegador, a consulta foi aberta e ampliada em 390 e 1366 px. A mesa foi verificada com dois a seis lugares. A validação da publicação continua em [[Backlog - Frontend]].

## Virada de página

Em `TurnGuide.jsx`, a aba Ações vira a página de Personagens da direita para a esquerda. Voltar inverte o movimento. A folha gira pelo centro em 620 ms com um gradiente de luz e sombra em `public/style.css`. A troca de aba restaura o tamanho original. Com a preferência de movimento reduzido, a troca é imediata.

Verificado no navegador local em larguras de 390 e 1440 px, nos dois sentidos, com ampliação e movimento reduzido.
