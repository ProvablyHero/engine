import { bcGameHashShuffle } from "./hash-shuffle.ts";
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

export async function bcGameKenoDraw(serverSeed: string, clientSeed: string, nonce: number): Promise<number[]> {
  const board = await bcGameHashShuffle(STARTING_BOARD, serverSeed, clientSeed, nonce);
  return board.slice(0, KENO_LIMITS.drawn);
}
