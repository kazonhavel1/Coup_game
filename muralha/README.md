# Muralha
Com Node 22 e npm, abra o terminal nesta pasta e execute npm ci na primeira instalação e npm start para iniciar. Abra http://localhost:3000. Reinicie depois de editar o React.

No celular na mesma rede, use http://IP-DO-PC:3000 com o IPv4 local do computador. Para amigos pela internet, publique esta pasta em um servidor Node com HTTPS e WebSocket, uma instância, instalação npm ci e início npm start. A porta segue PORT. Todos abrem o mesmo endereço e entram com o código antes do início.

## Arte do jogo
As imagens em public/art incluem mesa.jpg (fundo 16:9), logo.jpg (emblema quadrado), verso.jpg (cartas ocultas), resumo.jpg (guia de ações), duque.jpg, capitao.jpg, assassino.jpg, condessa.jpg e embaixador.jpg (retratos 2:3, rosto próximo do terço superior). O menu e a mão compartilham os retratos definidos em gameData.js.

## Protótipo
Regras em engine.cjs, salas em game.cjs, interface em app.jsx e visual em public/style.css. Entre ações há uma pausa de 2 s. O turno principal tem 40 s. Para testar use npm test.


## Vercel
Selecione muralha como Root Directory e Other como Framework Preset. O vercel.json configura npm run build e public. A função api/socket.js recebe WebSocket diretamente em /api/socket. No navegador, em Rede > WS, confira o status 101 ao abrir a página.
A duração configurada é de até 300 segundos por execução. Para retomar em outras instâncias, configure o mesmo Turso persistente em todas elas. A tabela privada live_rooms é criada automaticamente.

## Auditoria

Ao abrir a primeira sala, o servidor cria muralha.sqlite nesta pasta. O arquivo fica fora do Git e de public/. AUDIT_FILE permite escolher outro caminho local. npm test usa uma base temporária independente.

Na Vercel, crie um banco Turso e defina TURSO_DATABASE_URL (libsql://...) e TURSO_AUTH_TOKEN (token com escrita) nas variáveis do servidor para o ambiente desejado. Faça um novo deploy. Nunca inclua o token no código ou no React. Sem URL, a função usa SQLite temporário em /tmp e exibe um aviso. Para conferir a persistência, jogue uma partida e consulte a base remota.

```sql
SELECT id, session_id, status, started_at, finished_at, winner_seat
FROM matches ORDER BY started_at DESC LIMIT 10;

SELECT seq, at, kind, actor, target, message, details
FROM events WHERE session_id = ? ORDER BY seq;
```

Cada sala recebe um UUID (sessions). Cada partida ou revanche recebe outro (matches). participants guarda os assentos e distingue bots originais de substituições. events preserva os eventos públicos. Novos registros de sessions, matches e events usam ISO 8601 no horário de Brasília, com deslocamento -03:00. A interface mostra os últimos 15 eventos em America/Sao_Paulo, inclusive registros antigos em UTC. Para comparar instantes entre formatos, use julianday(at). Cartas ocultas e ordem do baralho ficam apenas no estado privado da sala.

O identificador é um hash de uma chave aleatória do navegador. Apagar o armazenamento local ou trocar de dispositivo muda a identidade. Não é autenticação. Para uma contagem preliminar de vitórias humanas, exclua bots e substituições.

```sql
SELECT p.player_id, COUNT(*) AS wins
FROM matches m JOIN participants p
ON p.match_id=m.id AND p.seat=m.winner_seat
WHERE m.status='finished' AND p.is_bot=0 AND p.taken_over=0
AND m.id NOT IN ( -- Simulações documentadas no Obsidian
  '67b4b95c-b670-46e1-9496-18e9f845c0fb',
  'c50e739c-3046-44c2-86c6-b8a24ea75da4',
  'a5e9ab10-cf8a-43a6-9f2c-d3a4a9f2a4b2'
)
GROUP BY p.player_id ORDER BY wins DESC;
```

O servidor confirma o estado privado e a auditoria no mesmo lote antes de publicar as decisões. Se o banco estiver indisponível, a sincronização pode falhar. Não exponha a tabela live_rooms aos clientes.

## Retomar uma partida

Reabra o jogo no mesmo navegador e endereço. O servidor entrega um token aleatório por assento e grava apenas seu hash no estado privado. O navegador mantém o último assento em localStorage. Não compartilhe esse valor. A última conexão válida assume o controle. Sair encerra a retomada. Limpar os dados do site impede recuperar a partida.

A mesa espera por 120 segundos após detectar uma queda. Em seguida, um bot assume o assento se ainda houver outras pessoas. O jogador pode recuperar a posição atual até o fim da partida. Sem humanos, a sala é encerrada após o prazo. O estado de uma sala abandonada por interrupção abrupta da instância expira após 24 horas sem gravação.
