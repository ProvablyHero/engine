import { inverseMultiplierTicks, MULTIPLIER_TARGETS, MULTIPLIER_WORDS } from "../../core/inverse-multiplier.ts";
import { floats } from "../../core/floats.ts";

export const SHUFFLE_LIMBO_V1 = {
  id: "shuffle-limbo-v1", operator: "shuffle", game: "limbo", algorithmVersion: "v1", status: "verified",
} as const;

export const LIMBO_LIMITS = MULTIPLIER_TARGETS;

export function shuffleLimboFromWord(word: number): number {
  return Math.min(LIMBO_LIMITS.maxTarget * 100, inverseMultiplierTicks(word)) / 100;
}

export async function shuffleLimboMultiplier(serverSeed: string, clientSeed: string, nonce: number): Promise<number> {
  const [fraction] = await floats(serverSeed, clientSeed, nonce, 1);
  return shuffleLimboFromWord(fraction * MULTIPLIER_WORDS);
}
