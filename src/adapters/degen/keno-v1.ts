import { hmacSha512 } from "../../core/crypto.ts";
import { KENO_LIMITS } from "../../games/keno/index.ts";

export const DEGEN_KENO_V1 = {
  id: "degen-keno-v1", operator: "degen", game: "keno",
  algorithmVersion: "v1", status: "verified",
} as const;

export const DEGEN_KENO_POOLS = [40, 50, 60, 70, 80] as const;
export type DegenKenoPool = typeof DEGEN_KENO_POOLS[number];

/** Returns the ten drawn numbers in the sorted order used by the bet API. */
export async function degenKenoDraw(serverSeed: string, clientSeed: string, nonce: number, poolSize: DegenKenoPool): Promise<number[]> {
  if (!DEGEN_KENO_POOLS.includes(poolSize) || !Number.isSafeInteger(nonce) || nonce < 0) {
    throw new RangeError("Invalid Degen Keno pool or nonce");
  }
  const remaining = Array.from({ length: poolSize }, (_, index) => index + 1);
  const digests = await Promise.all(Array.from({ length: KENO_LIMITS.drawn }, (_, cursor) =>
    hmacSha512(serverSeed, `${clientSeed}:${nonce}:${cursor}`)));
  return digests.map(bytes => {
    const word = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
    const index = Math.floor(word * remaining.length / 2 ** 32);
    return remaining.splice(index, 1)[0];
  }).sort((left, right) => left - right);
}
