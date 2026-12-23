import { createHash } from "crypto";

// Secret gift links: /gift/<code>. Only a SHA-256 hash of each code is kept
// here (the repo is public), so the link itself can't be read from the code.
export interface Gift {
  id: string;
  hash: string;
  recipient: string;
  note: string;
}

export const GIFTS: Gift[] = [
  {
    id: "secret-santa-boki",
    hash: "f70bb412c5b09f4f388b0636909dfb22cbee1529cca820def5c82745feec976c",
    recipient: "Боки",
    note: "Среќни празници! Овој дуксер е за #1 фанот на Борец од Скопје ;) Само одбери големина, внеси го меилот и кликни Нарачај.",
  },
];

export function findGift(code: string): Gift | undefined {
  const hash = createHash("sha256").update(code).digest("hex");
  return GIFTS.find((g) => g.hash === hash);
}
