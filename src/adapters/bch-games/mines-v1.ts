import { MINES_TILE_COUNT } from "../../games/mines/index.ts";
import { bchGamesDraw } from "./draw.ts";

export const BCH_GAMES_MINES_V1 = {
  id: "bch-games-mines-v1", operator: "bch-games", game: "mines",
  algorithmVersion: "v1", status: "verified",
} as const;

/** Returns sorted zero-based tile indices, numbered across each row from the top left. */
export async function bchGamesMinesPositions(serverSeed: string, clientSeed: string, nonce: number, mineCount: number): Promise<number[]> {
  if (!Number.isInteger(mineCount) || mineCount < 1 || mineCount >= MINES_TILE_COUNT) {
    throw new RangeError("BCH.games mine count must be 1 to 24");
  }

  const tiles = await bchGamesDraw(serverSeed, clientSeed, nonce, MINES_TILE_COUNT, mineCount);
  return tiles.sort((a, b) => a - b);
}
