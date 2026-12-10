import { MINES_TILE_COUNT } from "../../games/mines/index.ts";
import { degenDraw } from "./draw.ts";

export const DEGEN_MINES_V1 = {
  id: "degen-mines-v1", operator: "degen", game: "mines",
  algorithmVersion: "v1", status: "verified",
} as const;

/** Returns the mine indices, numbered from zero across each row. */
export async function degenMinesPositions(serverSeed: string, clientSeed: string, nonce: number, mineCount: number): Promise<number[]> {
  if (!Number.isInteger(mineCount) || mineCount < 1 || mineCount >= MINES_TILE_COUNT) {
    throw new RangeError("Degen mine count must be 1 to 24");
  }
  return degenDraw(serverSeed, clientSeed, nonce, MINES_TILE_COUNT, mineCount);
}
