import React from "react";
import { names, desc } from "../gameData.js";

export default function Rules() {
  return (
    <details>
      <summary>Como jogar</summary>
      <p>
        Cada pessoa começa com duas cartas secretas e duas moedas. Existem três
        cópias de cada papel. Quem perder as duas cartas sai e devolve as moedas
        ao tesouro. Vence a última pessoa com cartas.
      </p>
      <p>
        Declare um papel mesmo sem a carta. Se alguém contestar, quem mentiu
        perde uma carta e a declaração falha. Se for verdade, o desafiante perde
        uma carta e quem provou o papel troca a carta por outra do baralho. O
        custo de uma ação nunca é devolvido.
      </p>
      <p>
        Depois das contestações, o alvo pode bloquear a extorsão com Capitão ou
        Embaixador e o assassinato com Condessa. Bloqueios também podem ser
        contestados. Se o tempo acabar, o jogo decide automaticamente. Nas
        contestações, o silêncio vale como passar.
      </p>
      <p>
        Para extorquir, escolha alguém com pelo menos 2 moedas. As taxas do
        Duque sempre rendem 3, mesmo se faltar dinheiro no tesouro. O Embaixador
        escolhe duas cartas para devolver entre todas as cartas da mão.
      </p>
      <p>
        Trabalhar · {desc[5]}. Exílio · {desc[6]}.
      </p>
      {names.map((x, i) => (
        <p key={x}>
          {x} · {desc[i]}
        </p>
      ))}
    </details>
  );
}
