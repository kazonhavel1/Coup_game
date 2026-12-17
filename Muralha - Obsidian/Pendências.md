---
title: "Pendências"
date: 2026-12-16
tags: [muralha, projeto]
---

# Pendências

[[00 - Início]] · [[Implementado]] · [[Arquitetura]]

> [!success] Implementado localmente em 16/12/2026
> Os textos abaixo preservam o escopo original. A mesa foi reorganizada por assento. O histórico exibe até 15 eventos. Falta validar o novo deploy.

## Lista de trabalho

- [x] 1. [[#Jogadas|Animar cada jogada preservando o histórico]]
- [x] 2. [[#Tela grande|Ampliar a mesa no computador]]
- [x] 3. [[#Transições|Animar início, perda de influência e fim de partida]]
- [x] 4. [[#Aviso no lobby|Avisar que a sala fecha ao iniciar]]

- [x] 5. Separar componentes, configurar o Prettier e organizar os dados da interface.
- [x] 6. Integrar as imagens, substituir a logo e distribuir os lugares em volta da mesa.
- [x] 7. Abrir a carta de resumo com animação e aplicar as regras do guia.
- [x] 8. Manter o histórico de sessões, participantes e vitórias em [[Arquitetura#Auditoria]].

- [x] 9. Recuperar assentos com token em [[Conexão e Sessões]].
- [x] 10. Aguardar dois segundos entre jogadas de humanos e bots.

- [x] 11. Incluir a carta de ações e validar Renda, Ajuda Externa e Golpe de Estado no servidor.
- [x] 12. Ocultar o aviso inicial após 3,5 segundos e mostrar o horário no histórico.

Detalhes e validação local em [[Mesa e resumo do turno]].

## Jogadas

**Proposta.** Destacar quem agiu, o alvo e o resultado. Mostrar moedas em movimento para renda, taxas e extorsão, cartas viradas para baixo na troca e um destaque sobre o alvo para assassinato e golpe. Diferenciar declaração, bloqueio, contestação e resolução.

Em `game.cjs`, registrar eventos públicos com identificador próprio e valores efetivamente transferidos. Em `app.jsx`, animar cada evento uma única vez, sem interpretar o texto do log. O banco mantém os eventos da sessão. O servidor envia as 15 mensagens mais recentes para a interface.

**Concluído quando** uma sequência de roubo, bloqueio e contestação aparecer na ordem correta, sem repetir animações, expor cartas privadas, esconder o histórico ou impedir uma resposta durante o prazo.

## Tela grande

**Problema relatado.** No PC, a mesa ocupa aproximadamente 30% da tela. A regra `.room` em `public/style.css` limita a largura a 920 px. Conferir também o espaçamento de `main`.

**Proposta.** Em telas largas, distribuir jogadores, cartas e ações pela área central e usar uma coluna lateral para o histórico. Em telas estreitas, manter a leitura em uma coluna.

**Concluído quando** a mesa aproveitar a largura disponível em 1440, 1920 e 2560 px, com dois e seis jogadores, sem cortes. Verificar também em 390 px que os botões permanecem acessíveis sem rolagem horizontal.

## Transições

**Proposta.** Animar a distribuição inicial, a revelação de uma carta perdida, a eliminação, a vitória, a derrota e a revanche. Perder a primeira carta deve ter um efeito mais discreto que perder a última.

Em `app.jsx`, comparar o estado anterior com o atual. Usar a mudança em `dead`, `count` e `winner` para identificar cada momento. Respeitar `prefers-reduced-motion` no CSS.

**Concluído quando** cada transição ocorrer uma vez, o eliminado puder continuar assistindo e a revanche limpar os efeitos anteriores.

## Aviso no lobby

O servidor já rejeita entradas quando `room.turn != null`. Falta comunicar essa regra antes de o anfitrião começar.

> [!example] Texto sugerido
> Depois que a partida começar, ninguém mais poderá entrar. Espere todos os seus amigos chegarem antes de iniciar.

Exibir o aviso perto do código da sala, visível também aos convidados. No `app.jsx`, posicioná-lo antes dos controles exclusivos do anfitrião, enquanto `turn == null`.

**Concluído quando** o aviso estiver visível no PC e no celular antes do início e uma terceira pessoa não conseguir entrar com o código depois que a partida começar.
