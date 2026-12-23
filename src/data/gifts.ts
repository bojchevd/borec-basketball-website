import { createDecipheriv, createHash } from "crypto";

// Secret gift links: /gift/<code>. Only a SHA-256 hash of each code is kept
// here (the repo is public), so the link itself can't be read from the code.
export interface Gift {
  id: string;
  hash: string;
  recipient: string;
  note: string;
  /** Pre-filled email and size, encrypted with the link's code (AES-256-GCM, base64 iv|tag|data) */
  prefill?: string;
}

export interface GiftPrefill {
  email?: string;
  size?: string;
}

export const GIFTS: Gift[] = [
  {
    id: "secret-santa-boki",
    hash: "f70bb412c5b09f4f388b0636909dfb22cbee1529cca820def5c82745feec976c",
    recipient: "Боки",
    note: "Среќни празници! Овој дуксер е за #1 фанот на Борец од Скопје ;) Само одбери големина, внеси го меилот и кликни Нарачај.",
    prefill: "fFzRHjYcU8gNKBv3ihCMN2qo01bcO+trBLrCD+95yOzHGLi/9Uly0osw+3j7dJXK/O7L8WtJMlk+ZrxBTQmcta44szgMnhNVRZt6Rw==",
  },
];

export function findGift(code: string): Gift | undefined {
  const hash = createHash("sha256").update(code).digest("hex");
  return GIFTS.find((g) => g.hash === hash);
}

export function readPrefill(gift: Gift, code: string): GiftPrefill {
  if (!gift.prefill) return {};
  try {
    const buf = Buffer.from(gift.prefill, "base64");
    const key = createHash("sha256").update(`prefill:${code}`).digest();
    const decipher = createDecipheriv("aes-256-gcm", key, buf.subarray(0, 12));
    decipher.setAuthTag(buf.subarray(12, 28));
    const json = Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString("utf8");
    return JSON.parse(json) as GiftPrefill;
  } catch {
    return {};
  }
}
