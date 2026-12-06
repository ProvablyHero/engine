import { gamdomSeedWord } from "./seed.ts";

export const GAMDOM_DICE_V1 = {
  id: "gamdom-dice-v1", operator: "gamdom", game: "dice", algorithmVersion: "v1", status: "verified",
} as const;

/** Replay the raw Dice result and the two-decimal result used by the captured client. */
export async function gamdomDiceRoll(serverSeed: string, clientSeed: string, nonce: number): Promise<{
  raw: number; ticks: number; value: number;
}> {
  const raw = await gamdomSeedWord(serverSeed, clientSeed, nonce) % 1_000_000_000;
  // Keep the client's operation order for values close to a display boundary.
  const ticks = Math.trunc(raw / 10_000_000 * 100);
  return { raw, ticks, value: ticks / 100 };
}
