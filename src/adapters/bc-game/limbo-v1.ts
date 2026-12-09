import { hmacSha256, toHex } from "../../core/crypto.ts";
import { assertSeed, INPUT } from "../../core/input.ts";

export const BC_GAME_LIMBO_V1 = {
  id: "bc-game-limbo-v1", operator: "bc-game", game: "limbo",
  algorithmVersion: "v1", status: "verified", variant: "Limbo98",
} as const;

const SCALE = 2 ** 52;
export const BC_GAME_LIMBO_MAX_RESULT = 98 * SCALE / 100;

export async function bcGameLimboMultiplier(serverSeed: string, clientSeed: string, nonce: number): Promise<number> {
  assertSeed(serverSeed, INPUT.serverSeed);
  assertSeed(clientSeed);
  if (!Number.isSafeInteger(nonce) || nonce < 0) throw new RangeError("Invalid Limbo nonce");

  const digest = toHex(await hmacSha256(serverSeed, `${clientSeed}:${nonce}`));
  const fraction = Number.parseInt(digest.slice(0, 13), 16) / SCALE;
  return Math.max(100, Math.floor(98 / (1 - fraction))) / 100;
}
