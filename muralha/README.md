# Muralha
Com Node 22 e npm, abra o terminal nesta pasta e execute npm ci na primeira instalação e npm start para iniciar. Abra http://localhost:3000. Reinicie depois de editar o React.

No celular na mesma rede, use http://IP-DO-PC:3000 com o IPv4 local do computador. Para amigos pela internet, publique esta pasta em um servidor Node com HTTPS e WebSocket, uma instância, instalação npm ci e início npm start. A porta segue PORT. Todos abrem o mesmo endereço e entram com o código antes do início.

## Arte do jogo
As imagens em public/art incluem mesa.jpg (fundo 16:9), logo.jpg (emblema quadrado), verso.jpg (cartas ocultas), resumo.jpg (guia de ações), duque.jpg, capitao.jpg, assassino.jpg, condessa.jpg e embaixador.jpg (retratos 2:3, rosto próximo do terço superior). O menu e a mão compartilham os retratos definidos em gameData.js.

## Protótipo
Regras em game.cjs, interface em app.jsx e visual em public/style.css. Salas em memória, sem contas. Desconectar durante o jogo deixa um bot no lugar. A sala termina quando o último humano sai. O turno principal tem 40 segundos. Para testar use npm test.


## Vercel
Selecione muralha como Root Directory e Other como Framework Preset. O vercel.json configura npm run build e public. A função api/socket.js recebe WebSocket diretamente em /api/socket. No navegador, em Rede > WS, confira o status 101 ao abrir a página.
Salas ficam na memória da instância. A duração configurada é de até 300 segundos por execução. Se a conexão cair, a sessão não é restaurada. Para partidas longas e várias instâncias, será necessário compartilhar o estado e implementar retomada de sessão.

## Auditoria

Ao abrir a primeira sala, o servidor cria muralha.sqlite nesta pasta. O arquivo fica fora do Git e de public/. AUDIT_FILE permite escolher outro caminho local. npm test usa uma base temporária independente.

Na Vercel, crie um banco Turso e defina TURSO_DATABASE_URL (libsql://...) e TURSO_AUTH_TOKEN (token com escrita) nas variáveis do servidor para o ambiente desejado. Faça um novo deploy. Nunca inclua o token no código ou no React. Sem URL, a função usa SQLite temporário em /tmp e exibe um aviso. Para conferir a persistência, jogue uma partida e consulte a base remota.

```sql
SELECT id, session_id, status, started_at, finished_at, winner_seat
FROM matches ORDER BY started_at DESC LIMIT 10;

SELECT seq, at, kind, actor, target, message, details
FROM events WHERE session_id = ? ORDER BY seq;
```

Cada sala recebe um UUID (sessions). Cada partida ou revanche recebe outro (matches). participants guarda os assentos e distingue bots originais de substituições. events preserva os eventos públicos e o horário UTC. A interface mostra os últimos 15. As cartas ocultas e a ordem do baralho não são gravadas.

O identificador é um hash de uma chave aleatória do navegador. Apagar o armazenamento local ou trocar de dispositivo muda a identidade. Não é autenticação. Para uma contagem preliminar de vitórias humanas, exclua bots e substituições.

```sql
SELECT p.player_id, COUNT(*) AS wins
FROM matches m JOIN participants p
ON p.match_id=m.id AND p.seat=m.winner_seat
WHERE m.status='finished' AND p.is_bot=0 AND p.taken_over=0
GROUP BY p.player_id ORDER BY wins DESC;
```

Se o banco falhar, o servidor tenta gravar o lote três vezes e mantém a fila para a próxima atualização da sala. Uma interrupção da instância pode perder lotes pendentes ou deixar registros em playing. A auditoria não restaura partidas.
