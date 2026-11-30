import { floats } from "../../core/floats.ts";

export const SHUFFLE_LIMBO_V1 = {
  id: "shuffle-limbo-v1", operator: "shuffle", game: "limbo", algorithmVersion: "v1", status: "verified",
} as const;

export const LIMBO_WORDS = 2 ** 32;
export const LIMBO_NUMERATOR = 99 * LIMBO_WORDS;
export const LIMBO_LIMITS = { minTarget: 1.01, maxTarget: 1_000_000 } as const;

/** Integer hundredths avoid a floating-point rounding step at the display boundary. */
export function shuffleLimboFromWord(word: number): number {
  if (!Number.isInteger(word) || word < 0 || word >= LIMBO_WORDS) throw new RangeError("Invalid Limbo random word");
  const ticks = Math.floor(LIMBO_NUMERATOR / (word + 1));
  return Math.min(LIMBO_LIMITS.maxTarget * 100, Math.max(100, ticks)) / 100;
}

export async function shuffleLimboMultiplier(serverSeed: string, clientSeed: string, nonce: number): Promise<number> {
  const [fraction] = await floats(serverSeed, clientSeed, nonce, 1);
  return shuffleLimboFromWord(fraction * LIMBO_WORDS);
}
