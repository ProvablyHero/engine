import { assertSeed } from "../../core/input.ts";
import { duelSeedBytes } from "./seed.ts";

export const DUEL_LIMBO_V1 = {
  id: "duel-limbo-v1", operator: "duel", game: "limbo", algorithmVersion: "v1", status: "verified",
} as const;

export const DUEL_LIMBO_MAX_RESULT = 2 ** 32;

/** Returns the six-decimal result before the wager's house edge is applied. */
export async function duelLimboMultiplier(serverSeed: string, clientSeed: string, nonce: number): Promise<number> {
  if (!Number.isSafeInteger(nonce) || nonce < 0) throw new RangeError("Invalid Duel Limbo nonce");
  assertSeed(clientSeed);
  const key = await crypto.subtle.importKey("raw", duelSeedBytes(serverSeed), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const message = new TextEncoder().encode(`${clientSeed}:${nonce}`);
  const digest = new DataView(await crypto.subtle.sign("HMAC", key, message));
  const word = digest.getUint32(0, false);
  return Math.max(1, Math.floor(DUEL_LIMBO_MAX_RESULT / (word + 1) * 1_000_000) / 1_000_000);
}
