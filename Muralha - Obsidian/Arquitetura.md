---
title: "Arquitetura"
date: 2026-12-16
tags: [muralha, projeto]
---

# Arquitetura

[[00 - Início]] · [[Implementado]] · [[Pendências]]

## Fluxo de uma jogada

```mermaid
flowchart TD
    A["React no navegador"] -->|"move + seq"| B["Socket.IO em /api/socket"]
    B --> C["game.cjs valida a jogada"]
    C --> D["Sala em memória"]
    D --> E["send cria uma visão por jogador"]
    E -->|"state"| A
```

O servidor decide se a ação é permitida. O cliente envia a versão da sala em `seq`, a ação e o alvo. Uma jogada com versão antiga é descartada. O servidor envia a cada jogador apenas a própria mão, as contagens e as cartas já reveladas dos demais.

## Mapa de arquivos

Todos os caminhos abaixo partem de `muralha/`.

| Arquivo | Responsabilidade |
| --- | --- |
| `app.jsx` | React 19. Estado da sala, conexão, relógio e composição da interface. |
| `components/` | Componentes React individuais. Consulte [[Mesa e resumo do turno]]. |
| `gameData.js` | Nomes, descrições, símbolos e caminhos dos retratos. |
| `public/art/` | Retratos, verso, mesa, logo e imagem do resumo. |
| `audit.cjs` | Registro em SQLite local ou libSQL remoto. |
| `public/style.css` | Tema, largura da mesa, cartas e adaptação para celular. |
| `public/index.html` | Carrega o CSS e o pacote `app.js` gerado pelo esbuild. |
| `game.cjs` | Salas, conexão, retomada, persistência e temporizadores. As regras, o baralho e os bots ficam em engine.cjs. |
| `local.cjs` | Servidor HTTP local para arquivos estáticos e partidas. |
| `api/socket.js` | Exporta o servidor HTTP com o mesmo motor de jogo para a Vercel. |
| `vercel.json` | Define o build, a saída `public` e a duração máxima de 300 segundos da função. |
| `test.cjs` | Exercita a função com dois clientes WebSocket na porta 31987. |

## Eventos e fases

`enter` cria uma sala ou entra por código. `start` distribui cartas e completa a mesa. `move` envia decisões. `leave` sai da sala. O cliente recebe `state` para atualizar a tela e `notice` para mensagens.

| Fase | O que acontece |
| --- | --- |
| `turn` | Jogador escolhe a ação e, quando necessário, o alvo. |
| `react` | Adversários podem contestar a declaração. |
| `guard` | O alvo aceita ou bloqueia. Para Ajuda Externa, todos os adversários ativos podem passar ou bloquear com Duque. |
| `counter` | Adversários podem contestar o bloqueio. |
| `lose` | Jogador escolhe qual carta revelar e perder. |
| `swap` | O Embaixador compra duas cartas. Cada comando devolve uma. A fase termina na segunda devolução e não concede moedas. |
| `end` | O servidor informa o vencedor. |

Nem toda ação passa por todas as fases. O servidor concede 12 segundos para `react` e `counter` e para o bloqueio de Ajuda Externa. As demais decisões humanas têm 40 segundos. A transição de dois segundos antecede o prazo de decisão. A segunda devolução na mesma troca é imediata.

> [!warning] Limites da hospedagem
> A instância mantém uma cópia em memória e grava o estado privado em live_rooms. Para retomar em outra instância é preciso compartilhar o banco. Veja [[Conexão e Sessões]] e [[Persistência e Concorrência]].

## Auditoria

O módulo audit.cjs grava sessões em sessions, partidas e revanches em matches, participantes em participants e eventos em events. A sequência inclui entrada, jogadas, decisões, perdas, resultado e saída. O servidor guarda o histórico no banco e envia só os últimos 15 eventos. As animações usam a sequência para evitar repetições.

O arquivo padrão é muralha/muralha.sqlite. Na Vercel, configurar TURSO_DATABASE_URL e TURSO_AUTH_TOKEN para persistência. O README traz as consultas de auditoria. O identificador local do navegador é provisório para o ranking.

### Conexão local com o Turso

Ao iniciar com Node 22, local.cjs carrega muralha/.env.local quando o arquivo existe. TURSO_DATABASE_URL aponta para o banco e TURSO_AUTH_TOKEN deve receber um token desse banco com leitura e escrita. Variáveis já definidas no processo têm precedência. Reiniciar o servidor após alterações.

O arquivo fica fora do Git. Não registrar credenciais no cofre. A Vercel usa variáveis próprias. Sem URL configurada, a execução local usa SQLite. Se o Turso recusar o token, a auditoria remota falha. Em 16/12/2026, a nova credencial local passou nos testes de leitura e escrita. A transação foi revertida e a tabela de teste não permaneceu no banco. O carregamento via local.cjs também foi validado. A primeira partida de teste criou as quatro tabelas. Consulte [[Cenários de Aceitação#Teste de auditoria no Turso]].
