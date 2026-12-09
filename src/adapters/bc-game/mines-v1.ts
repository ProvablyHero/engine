import { MINES_TILE_COUNT } from "../../games/mines/index.ts";
import { bcGameHashShuffle } from "./hash-shuffle.ts";

export const BC_GAME_MINES_V1 = {
  id: "bc-game-mines-v1", operator: "bc-game", game: "mines",
  algorithmVersion: "v1", status: "verified", variant: "Mines98",
} as const;

// Starting permutation in BC.Game's published mines.html verifier.
const STARTING_BOARD = [
  7, 2, 19, 25, 1, 13, 5, 24, 14, 6, 15, 9, 22, 16, 3, 17, 18, 20, 8, 21, 4, 12, 10, 23, 11,
];

/** Returns mine positions in draw order using zero-based, row-major indices. */
export async function bcGameMinesPositions(serverSeed: string, clientSeed: string, nonce: number, mineCount: number): Promise<number[]> {
  if (!Number.isInteger(mineCount) || mineCount < 1 || mineCount >= MINES_TILE_COUNT) {
    throw new RangeError("BC.Game mine count must be 1 to 24");
  }

  const cards = await bcGameHashShuffle(STARTING_BOARD, serverSeed, clientSeed, nonce);
  return cards.slice(0, mineCount).map(tile => tile - 1);
}
