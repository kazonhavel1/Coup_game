---
title: Conexão e Sessões
tags: [muralha, projeto]
---

# Conexão e Sessões

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

## Rede local

Em `muralha/`, execute `npm ci` na primeira instalação e `npm start`. Abra `http://localhost:3000` no PC. No celular conectado à mesma rede, use o IPv4 do PC na porta 3000. Entre com o código antes do início.

## Hospedagem

Em Rede → WS do navegador, confira a resposta 101 em `/api/socket`. Teste a troca de `state` nos dois aparelhos.

A função tem duração configurada de até 300 segundos. Para compartilhar a partida entre instâncias, use um banco Turso comum. Veja [[Modelo de Dados]].

## Retomada automática

O servidor emite um token aleatório por assento. O navegador guarda o último código e token em localStorage, na chave muralha-seat. Ao conectar ou atualizar, o cliente pede a retomada. O servidor exige o hash correspondente ao lugar na sala aberta. O código público e o nome não bastam. A conexão mais recente substitui a anterior.

- O jogador volta pelo mesmo navegador e endereço. Não deve compartilhar o token. Limpar os dados do site remove a chave.
- Após detectar a queda, a mesa pausa por até 120 segundos. Durante esse período, ninguém altera a mão ou o saldo e o tempo restante é preservado.
- Se ainda houver outros participantes humanos, após o prazo um bot assume. O titular pode voltar com o estado atual enquanto durar a partida. As ações do bot permanecem e a substituição fica registrada para o ranking.
- No lobby, o lugar expira após o prazo. Se todos desconectarem, a sala espera o último prazo antes de encerrar. Sair por vontade própria cancela a retomada.
- O calendário de testes da Vercel continua separado da validação local. Consulte [[Cenários de Aceitação]].
