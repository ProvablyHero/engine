import { hmacSha256, sha256Hex, toHex } from "../../core/crypto.ts";

export const BC_GAME_CRASH_V1 = {
  id: "bc-game-crash-v1", operator: "bc-game", game: "crash", algorithmVersion: "v1", status: "verified",
} as const;

export const BC_GAME_CRASH_BLOCK_HASH = "000000000000000000010283162e089cc99f643ee5043141412e839945afe2f9";

function crashMultiplier(fraction: number): number {
  return Math.max(100, Math.floor(99 / (1 - fraction))) / 100;
}

export const BC_GAME_CRASH_MAX_RESULT = crashMultiplier(0.999999999);

/** Replays Classic Crash using the salt from Bitcoin block 967,100. */
export async function bcGameCrashReplay(roundHash: string, blockHash = BC_GAME_CRASH_BLOCK_HASH) {
  if (!/^[a-f0-9]{64}$/i.test(roundHash)) throw new RangeError("Invalid BC.Game Crash round hash");
  if (blockHash.toLowerCase() !== BC_GAME_CRASH_BLOCK_HASH) throw new RangeError("Invalid BC.Game Crash salt");
  const hash = roundHash.toLowerCase();
  const bytes = Uint8Array.from(hash.match(/../g)!, byte => Number.parseInt(byte, 16));
  const [digest, previousHash] = await Promise.all([hmacSha256(BC_GAME_CRASH_BLOCK_HASH, bytes), sha256Hex(hash)]);
  const fraction = Number.parseInt(toHex(digest).slice(0, 13), 16) / 2 ** 52;
  // The published verifier rounds the fraction before computing the multiplier.
  return { multiplier: crashMultiplier(Number(fraction.toPrecision(9))), previousHash };
}
