import { MINES_TILE_COUNT } from "../../games/mines/index.ts";
import { duelShuffle } from "./shuffle.ts";

export const DUEL_MINES_V1 = {
  id: "duel-mines-v1", operator: "duel", game: "mines", algorithmVersion: "v1", status: "verified",
} as const;

/** Returns sorted zero-based cell numbers, numbered across each row from the top left. */
export async function duelMinesPositions(serverSeed: string, clientSeed: string, nonce: number, mineCount: number): Promise<number[]> {
  if (!Number.isInteger(mineCount) || mineCount < 1 || mineCount >= MINES_TILE_COUNT) {
    throw new RangeError("Duel mine count must be 1 to 24");
  }
  const board = await duelShuffle(serverSeed, clientSeed, nonce, MINES_TILE_COUNT);
  return board.slice(0, mineCount).sort((a, b) => a - b);
}
