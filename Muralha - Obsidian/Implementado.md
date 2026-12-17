---
title: "Implementado"
date: 2026-12-16
tags: [muralha, projeto]
---

# Implementado

[[00 - Início]] · [[Arquitetura]] · [[Pendências]]

## Da sala à revanche

- [x] Criação e entrada por código de seis dígitos, com nome de jogador.
- [x] Mesa para 2 a 6 participantes, com amigos, bots ou ambos.
- [x] Início controlado pelo anfitrião. O servidor recusa novas entradas a partir desse momento.
- [x] Duas cartas secretas e duas moedas por pessoa. O baralho tem três cópias de cada papel.
- [x] Blefes, contestações, bloqueios e escolha da carta a revelar.
- [x] Temporizador, decisões automáticas, histórico e indicação de quem deve agir.
- [x] Eliminação ao perder a segunda carta, vitória da última pessoa com influência e opção de revanche.

## Regras da variante atual

O tesouro começa com seis moedas. A vitória depende de manter influência. Não há pontuação por selos.

| Ação ou papel | Efeito |
| --- | --- |
| Renda | Recebe 1 moeda do tesouro, sem bloqueio ou contestação. |
| Ajuda Externa | Recebe 2 moedas. Qualquer adversário pode bloquear com Duque. O bloqueio pode ser contestado. |
| Duque | Taxas. Recebe 3 moedas mesmo se o tesouro tiver menos. Não aceita bloqueio. |
| Capitão | Extorquir. Pega 2 moedas de um alvo que tenha pelo menos 2. Capitão ou Embaixador podem bloquear. |
| Assassino | Paga 3 moedas para tirar uma influência. A Condessa pode bloquear. |
| Condessa | Bloqueia o Assassino. |
| Embaixador | Compra 2 cartas e devolve 2, uma por vez, sem bônus em moedas. Não aceita bloqueio. |
| Golpe de Estado | Paga 7 moedas para tirar uma influência, sem bloqueio nem contestação. Obrigatório ao iniciar o turno com 10 ou mais moedas. |

A Condessa responde ao Assassino. O bloqueio pode ser contestado, mas não recebe outro bloqueio. Também se pode contestar um papel cuja ação não aceite bloqueio. O pagamento de uma ação não volta em caso de bloqueio ou blefe descoberto.

## Verificação

Em `muralha/`, execute `npm ci` na primeira instalação e `npm start` para abrir o jogo em [localhost](http://localhost:3000). Use `npm test` para simular dois clientes. O teste verifica entrada por código, privacidade da mão adversária, taxas de 3 moedas, troca de duas cartas sem bônus, custo de 3 moedas do Assassino, bloqueio, contestação e eliminação. Ele não avalia o layout nem a experiência no celular.

O funcionamento do deploy foi confirmado pelo responsável pelo projeto após a correção do erro 500. A publicação das alterações visuais e das novas regras ainda não foi validada.
## Interface e auditoria

- [x] Animações das ações e transições com suporte a movimento reduzido.
- [x] Mesa ampliada, histórico lateral no PC e aviso de fechamento no lobby.
- [x] Registro em SQLite de sessões, partidas, participantes, eventos e vencedores. Consulte [[Arquitetura#Auditoria]].

## Mesa e guia de turno

- [x] Menu com as cinco cartas em leque, novo brasão e fundo de madeira.
- [x] Mesa relativa ao jogador, mão embaixo e adversários nas laterais e no topo.
- [x] Versos das influências secretas e retratos das influências reveladas.
- [x] Botão **Resumo do turno** com animação, ampliação e informações da fase.
- [x] Custos, bloqueios, validações e bots ajustados ao guia fornecido.

Veja [[Mesa e resumo do turno]] para consultar os arquivos, o comportamento em telas menores e os testes.

## Notificações

- [x] Avisos animados de erro no navegador, inclusive com o guia de turno aberto. Veja [[Integração com o frontend#Notificações de erro]].

## Reconexão e ritmo de jogo

- [x] Retomada automática com token, mão, moedas, fase e tempo restante. Consulte [[Conexão e Sessões]].
- [x] Pausa de dois segundos antes da próxima decisão para jogadores e bots, com indicador na mesa e sem reduzir o tempo disponível.
- [x] Estado privado em SQLite ou Turso e testes entre instâncias. Consulte [[Persistência e Concorrência]].

## Consulta e histórico

- [x] Abas Personagens e Ações com ampliação independente.
- [x] Mensagens centrais temporárias de 3,5 segundos. A vitória permanece visível.
- [x] Horário de Brasília de cada evento no histórico, com segundos e data completa ao passar o mouse.
- [x] Conferência de seis jogadores no Turso e correção das atualizações após saída simultânea. Ver [[Cenários de Aceitação]].
