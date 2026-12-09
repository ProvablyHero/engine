import { hmacSha256, sha256Hex, toHex } from "../../core/crypto.ts";
import { assertSeed, INPUT } from "../../core/input.ts";
import { KENO_LIMITS } from "../../games/keno/index.ts";

export const BC_GAME_KENO_V1 = {
  id: "bc-game-keno-v1", operator: "bc-game", game: "keno",
  algorithmVersion: "v1", status: "verified", variant: "KenoSingle98",
} as const;

// Starting permutation from BC.Game's published keno_single.html verifier.
const STARTING_BOARD = [
  1, 30, 11, 40, 2, 29, 12, 39, 3, 28, 13, 38, 4, 27, 14, 37, 5, 26, 15, 36,
  6, 25, 16, 35, 7, 24, 17, 34, 8, 23, 18, 33, 9, 22, 19, 32, 10, 21, 20, 31,
];

function sortByRotatedHash(board: number[], hash: string): number[] {
  return board
    .map((number, index) => ({ number, key: hash.slice(index) + hash.slice(0, index) }))
    .sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0)
    .map(({ number }) => number);
}

export async function bcGameKenoDraw(serverSeed: string, clientSeed: string, nonce: number): Promise<number[]> {
  assertSeed(serverSeed, INPUT.serverSeed);
  assertSeed(clientSeed);
  if (!Number.isSafeInteger(nonce) || nonce < 0) throw new RangeError("Invalid Keno nonce");
  const hmac = toHex(await hmacSha256(serverSeed, `${clientSeed}:${nonce}`));
  const firstHash = await sha256Hex(hmac);
  const secondHash = await sha256Hex(firstHash);
  const firstPass = sortByRotatedHash(STARTING_BOARD, firstHash);
  return sortByRotatedHash(firstPass, secondHash).slice(0, KENO_LIMITS.drawn);
}
