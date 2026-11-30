import { hmacSha256, sha256Hex } from "../../core/crypto.ts";
import { inverseMultiplierTicks } from "../../core/inverse-multiplier.ts";

export const SHUFFLE_CRASH_V1 = {
  id: "shuffle-crash-v1", operator: "shuffle", game: "crash", algorithmVersion: "v1", status: "verified",
} as const;
export const SHUFFLE_CRASH_BLOCK_HASH = "000000000000000000033ab71b5fa7edcafe388e5f49719f1de8e1f8d0670460";
export const SHUFFLE_CRASH_MAX_RESULT = inverseMultiplierTicks(0) / 100;

export async function shuffleCrashReplay(roundHash: string, blockHash = SHUFFLE_CRASH_BLOCK_HASH) {
  const hex = /^[0-9a-fA-F]{64}$/;
  if (!hex.test(roundHash) || !hex.test(blockHash)) throw new RangeError("Invalid Crash hash");
  const [digest, previousHash] = await Promise.all([hmacSha256(roundHash, blockHash), sha256Hex(roundHash)]);
  const word = new DataView(digest.buffer, digest.byteOffset, digest.byteLength).getUint32(0);
  return { multiplier: inverseMultiplierTicks(word) / 100, previousHash };
}
