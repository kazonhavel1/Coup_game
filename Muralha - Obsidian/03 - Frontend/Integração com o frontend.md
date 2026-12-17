---
title: Integração com o frontend
tags: [muralha, projeto]
---

# Integração com o frontend

[[00 - Início|Início]] · [[Fases de Desenvolvimento|Roadmap]]

`app.jsx` recebe `state`, apresenta as escolhas da fase e envia `move` com a versão exibida. O servidor decide o resultado. Veja [[Comandos da API]].

| Tela | O que conferir |
| --- | --- |
| Lobby | [[Pendências#Aviso no lobby\|Aviso antes do início]] para convidados e anfitrião |
| Mesa | [[Pendências#Tela grande\|Largura e histórico]] com dois e seis participantes |
| Ação | [[Pendências#Jogadas\|Ordem dos eventos]] e tempo para responder |
| Fim | [[Pendências#Transições\|Eliminação, vitória e revanche]] com movimento reduzido |

[[Backlog]]

## Mesa e consulta

Veja [[Mesa e resumo do turno]] para os componentes, assentos, imagens e controles. A consulta lê o estado já recebido e não envia uma jogada.

## Notificações de erro

O componente `Notifications.jsx` usa `react-native-toast-message` com o alias npm de `react-native` para `react-native-web`. O esbuild lê JSX nos arquivos .js da biblioteca. O topo da tela recebe avisos de conexão, sala, jogadas inválidas, falhas de gravação e erros inesperados da interface. A carta de resumo tem uma instância própria enquanto o diálogo está aberto.

O aviso some em 5,5 segundos e pode ser fechado pelo botão. O aviso de auditoria permanece também na sala enquanto a falha persistir. Tentativas de reconexão e estados consecutivos com a mesma falha de auditoria não repetem a notificação. A validação da jogada permanece em game.cjs.

Testes locais em navegador cobriram código inexistente, perda de conexão, erro sobre o resumo, fechamento manual e automático e falha de banco isolada sem repetição.
