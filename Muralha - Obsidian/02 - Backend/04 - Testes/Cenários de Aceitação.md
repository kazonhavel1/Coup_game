---
title: Cenários de Aceitação
tags: [muralha, projeto]
---

# Cenários de Aceitação

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

## Automação

![[Implementado#Verificação]]

## Validação manual da publicação

| Área | Ação | Resultado esperado |
| --- | --- | --- |
| Rede | Entrar por celular e PC e tentar uma terceira entrada após iniciar | Dois clientes sincronizados e entrada tardia recusada |
| Banco | Sair com o último humano e consultar o código antigo | Sala removida da memória |
| Backend | Enviar outra decisão com a versão anterior | Nenhum efeito duplicado |
| Frontend | Contestar um bloqueio durante a animação | Resposta disponível e sequência correta no histórico |

Registrar os resultados no [[Backlog]].

## Validação do resumo no servidor

O teste local `npm test` envia comandos diretamente pelo Socket.IO, sem a interface. Antes de cada ação válida, envia comandos inválidos com a mesma versão e confere se o servidor manteve a fase, o saldo e o direito de agir.

- [x] Recusar Assassino e Exílio sem saldo, Condessa como ação inicial e alvo próprio ou inexistente.
- [x] Recusar uma versão anterior do turno e bloqueios fora da fase de defesa.
- [x] Recusar bloqueio de assassinato por Capitão ou Embaixador e de extorsão pela Condessa.
- [x] Confirmar a transferência de duas moedas e recusar extorsão de alvo sem saldo.
- [x] Impedir que o Embaixador passe ou devolva uma posição inexistente. Confirmar as duas devoluções sem bônus e o sigilo da mão.

A referência das ações está em [[Regras Gerais]]. A verificação acima é local.

## Teste de auditoria no Turso

Em 16/12/2026 às 22h28 de São Paulo, dois clientes Socket.IO usaram a função local conectada ao Turso remoto. A sala 901134 criou as tabelas sessions, matches, participants e events. A sessão 44062b9f-003e-4e77-90bb-863938c171be foi encerrada. A partida 67b4b95c-b670-46e1-9496-18e9f845c0fb terminou com status finished e vitória de TESTE_TURSO_A sobre TESTE_TURSO_B.

A sequência de 44 eventos contém duas entradas, 39 eventos de partida, duas saídas e o encerramento. Os 39 eventos coincidiram com os dois clientes em tipo, horário, autor, alvo, mensagem e detalhes. A sequência não apresentou lacunas nem duplicações.

> [!important] Ranking
> Excluir a partida acima pelo ID. Os clientes simulados ocupam assentos humanos. O teste não verificou a implantação da Vercel.
