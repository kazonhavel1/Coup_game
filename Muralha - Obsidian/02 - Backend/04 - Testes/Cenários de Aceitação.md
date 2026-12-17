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

- [x] Recusar Assassino e Golpe de Estado sem saldo, Condessa como ação inicial e alvo próprio ou inexistente.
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

## Recuperação e intervalo

O comando npm test executa resume.test.cjs em SQLite isolado. Foram verificados retorno em outra instância, token inválido, exclusividade da conexão, saída voluntária, expiração, recuperação do bot e bloqueio de jogadas antecipadas. No navegador, foram testados atualização com saldo alterado, atualização com quatro cartas durante a troca, queda e reinício do servidor local com dois clientes. Falta repetir na publicação com Turso.

## Ações gerais

Os testes em actions.test.cjs cobrem Renda, Ajuda Externa com vários adversários, bloqueio de Duque contestado ou aceito, custo de 7 e golpe obrigatório a partir de 10 moedas. No navegador, foram verificadas as abas em 390 px, a expiração do aviso de início, a hora no histórico e uma partida com bloqueio da Ajuda Externa.

## Seis jogadores no Turso em 16/12/2026

O servidor local recebeu seis clientes Socket.IO simulados. A partida acelerada usou o Turso remoto. A pausa de dois segundos foi testada separadamente em SQLite local.

- Na sala 523710, a partida `c50e739c-3046-44c2-86c6-b8a24ea75da4` chegou à vitória. Uma atualização tardia após sair interrompeu o teste com quatro saídas gravadas. A sessão foi encerrada com um evento de auditoria explícito. O servidor agora verifica se a conexão ainda pertence à sala antes de enviar o estado.
- Na sala 183984, a partida `a5e9ab10-cf8a-43a6-9f2c-d3a4a9f2a4b2` durou de 22:57:31 a 22:57:37 de Brasília. TESTE6_5 venceu após 34 turnos. A auditoria gravou 194 eventos consecutivos, dos quais 181 do início à vitória, seis entradas, seis saídas e um encerramento. Os seis históricos coincidiram com o banco. Conferimos mãos e saldos finais antes da limpeza do estado privado.
- O roteiro exercitou Renda, Ajuda Externa, taxas, troca, extorsão, assassinato, bloqueios, blefe contestado e Golpe de Estado com sete e dez moedas. O servidor rejeitou ações sem saldo, extorsão contra si mesmo e Renda com dez moedas.

A consulta de exemplo no README exclui as duas partidas e a simulação anterior do ranking.
