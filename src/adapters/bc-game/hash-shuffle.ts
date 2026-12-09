import { hmacSha256, sha256Hex, toHex } from "../../core/crypto.ts";
import { assertSeed, INPUT } from "../../core/input.ts";
function sortByRotatedHash(board: number[], hash: string): number[] {
  return board
    .map((number, index) => ({ number, key: hash.slice(index) + hash.slice(0, index) }))
    .sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0)
    .map(({ number }) => number);
}

/** BC.Game's Keno Single and Mines use two stable sorts with rotated hex digests. */
export async function bcGameHashShuffle(board: number[], serverSeed: string, clientSeed: string, nonce: number): Promise<number[]> {
  assertSeed(serverSeed, INPUT.serverSeed);
  assertSeed(clientSeed);
  if (!Number.isSafeInteger(nonce) || nonce < 0) throw new RangeError("Invalid nonce");
  const hmac = toHex(await hmacSha256(serverSeed, `${clientSeed}:${nonce}`));
  const firstHash = await sha256Hex(hmac);
  const secondHash = await sha256Hex(firstHash);
  return sortByRotatedHash(sortByRotatedHash(board, firstHash), secondHash);
}
