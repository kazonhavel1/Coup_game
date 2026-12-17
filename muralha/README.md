# Muralha
Com Node 22 e npm, abra o terminal nesta pasta e execute npm ci na primeira instalação e npm start para iniciar. Abra http://localhost:3000. Reinicie depois de editar o React.

No celular na mesma rede, use http://IP-DO-PC:3000 com o IPv4 local do computador. Para amigos pela internet, publique esta pasta em um servidor Node com HTTPS e WebSocket, uma instância, instalação npm ci e início npm start. A porta segue PORT. Todos abrem o mesmo endereço e entram com o código antes do início.

## Arte opcional
Coloque JPGs próprios em public/art. Use cidade.jpg (paisagem 16:9, foco à direita), duque.jpg, capitao.jpg, assassino.jpg, condessa.jpg e embaixador.jpg (retratos 2:3, rosto próximo do terço superior). Atualize a página. Sem arquivos, o CSS mantém o cenário abstrato e os símbolos.

## Protótipo
Regras em server.cjs, interface em app.jsx e visual em public/style.css. Salas em memória, sem contas. Desconectar durante o jogo deixa um bot no lugar. A sala termina quando o último humano sai. Sem limite de tempo para a ação principal. Para testar use npm test.


## Vercel
Selecione muralha como Root Directory e Other como Framework Preset. O vercel.json configura npm run build e public. A função api/socket.js recebe WebSocket diretamente em /api/socket. No navegador, em Rede > WS, confira o status 101 ao abrir a página.
Salas ficam na memória da instância. A duração configurada é de até 300 segundos por execução. Se a conexão cair, a sessão não é restaurada. Para partidas longas e várias instâncias, será necessário compartilhar o estado e implementar retomada de sessão.
