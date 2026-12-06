import { hmacSha256, sha256Hex, toHex } from "../../core/crypto.ts";

export const GAMDOM_CRASH_V1 = {
  id: "gamdom-crash-v1", operator: "gamdom", game: "crash", algorithmVersion: "v1", status: "verified",
} as const;

export const GAMDOM_CRASH_BLOCK_HASH = "00000000000000000000edc5e1ed1ff95db154803c98356e3856e8eb8c74fd2d";

const SCALE = 2n ** 52n;
export const GAMDOM_CRASH_MAX_RESULT = Number(SCALE);

/** Replay a completed round from the chain that started at game 12152253. */
export async function gamdomCrashReplay(roundHash: string) {
  if (!/^[a-f0-9]{64}$/i.test(roundHash)) throw new RangeError("Invalid Gamdom Crash round hash");
  const hash = roundHash.toLowerCase();
  const [digest, previousHash] = await Promise.all([hmacSha256(hash, GAMDOM_CRASH_BLOCK_HASH), sha256Hex(hash)]);
  const hex = toHex(digest);
  const ticks = BigInt(`0x${hex}`) % 100n === 0n ? 100n : 100n * SCALE / (SCALE - BigInt(`0x${hex.slice(0, 13)}`));
  const crashPoint = `${ticks / 100n}.${String(ticks % 100n).padStart(2, "0")}`;
  return { crashPoint, previousHash };
}
