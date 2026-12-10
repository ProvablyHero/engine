import { hmacSha512 } from "../../core/crypto.ts";

/** Returns sorted zero-based positions drawn without replacement. */
export async function degenDraw(serverSeed: string, clientSeed: string, nonce: number, poolSize: number, count: number): Promise<number[]> {
  if (!Number.isSafeInteger(nonce) || nonce < 0) throw new RangeError("Invalid Degen nonce");

  const remaining = Array.from({ length: poolSize }, (_, index) => index);
  const digests = await Promise.all(Array.from({ length: count }, (_, cursor) =>
    hmacSha512(serverSeed, `${clientSeed}:${nonce}:${cursor}`)));
  return digests.map(bytes => {
    const word = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
    const index = Math.floor(word * remaining.length / 2 ** 32);
    return remaining.splice(index, 1)[0];
  }).sort((left, right) => left - right);
}
