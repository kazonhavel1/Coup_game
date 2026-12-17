export const names = [
  "Duque",
  "Capitão",
  "Assassino",
  "Condessa",
  "Embaixador",
];
export const desc = [
  "Taxas · Receba 3 moedas. Sem bloqueio.",
  "Extorquir · Pegue 2 moedas. Capitão ou Embaixador podem bloquear.",
  "Assassinar · Pague 3 moedas para tirar uma influência. A Condessa pode bloquear.",
  "Bloqueie o Assassino",
  "Trocar · Compre 2 cartas e devolva 2. Sem bloqueio.",
  "Ganhe 2 moedas e acrescente 1 ao tesouro",
  "Pague 8 moedas para retirar uma carta sem bloqueio",
];

export const symbols = {
  start: "城",
  declare: "令",
  attack: "影",
  coins: "◉",
  block: "守",
  exile: "追",
  swap: "⇄",
  loss: "破",
  out: "滅",
  win: "勝",
  challenge: "疑",
  pass: "→",
  accept: "✓",
  timeout: "◷",
  leave: "↗",
};

export const portraits = [
  "duque",
  "capitao",
  "assassino",
  "condessa",
  "embaixador",
].map((file) => "/art/" + file + ".jpg");
