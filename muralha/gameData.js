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
  "Receba 1 moeda. Sem bloqueio ou contestação.",
  "Pague 7 moedas para tirar uma influência. Sem bloqueio ou contestação.",
  "Receba 2 moedas. O Duque pode bloquear.",
];

export const symbols = {
  start: "城",
  declare: "令",
  attack: "影",
  coins: "◉",
  block: "守",
  coup: "追",
  aid: "援",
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
