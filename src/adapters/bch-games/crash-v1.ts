import { hmacSha256, sha256Hex } from "../../core/crypto.ts";
import { MULTIPLIER_WORDS } from "../../core/inverse-multiplier.ts";

export const BCH_GAMES_CRASH_V1 = {
  id: "bch-games-crash-v1", operator: "bch-games", game: "crash", algorithmVersion: "v1", status: "verified",
} as const;

export const BCH_GAMES_CRASH_BLOCK_HASH = "0000000000000000011bf8b910b68c18928003daebcd55db6ddd9a3eff795643";
export const BCH_GAMES_CRASH_MAX_RESULT = 1_000_000;

/** Replays Crash on the chain salted with Bitcoin Cash block 663,000. */
export async function bchGamesCrashReplay(roundHash: string, blockHash = BCH_GAMES_CRASH_BLOCK_HASH) {
  if (!/^[a-f0-9]{64}$/i.test(roundHash)) throw new RangeError("Invalid BCH.games Crash round hash");
  if (blockHash.toLowerCase() !== BCH_GAMES_CRASH_BLOCK_HASH) throw new RangeError("Invalid BCH.games Crash block hash");

  const hash = roundHash.toLowerCase();
  const [digest, previousHash] = await Promise.all([hmacSha256(hash, BCH_GAMES_CRASH_BLOCK_HASH), sha256Hex(hash)]);
  const word = new DataView(digest.buffer, digest.byteOffset, digest.byteLength).getUint32(0);
  const raw = MULTIPLIER_WORDS / (word + 1) * (1 - 0.01);
  const bounded = Math.min(BCH_GAMES_CRASH_MAX_RESULT, Math.max(1, raw));
  return { multiplier: Math.floor(bounded * 100) / 100, previousHash };
}
