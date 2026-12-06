import { MINES_TILE_COUNT } from "../../games/mines/index.ts";
import { gamdomDraw } from "./draw.ts";

export const GAMDOM_MINES_V1 = {
  id: "gamdom-mines-v1", operator: "gamdom", game: "mines", algorithmVersion: "v1", status: "verified",
} as const;

/** Returns mine positions in draw order. Cell zero is at the top left; indices run across each row. */
export async function gamdomMinesPositions(serverSeed: string, clientSeed: string, nonce: number, mineCount: number): Promise<number[]> {
  if (!Number.isInteger(mineCount) || mineCount < 1 || mineCount >= MINES_TILE_COUNT) {
    throw new RangeError("Gamdom mine count must be 1 to 24");
  }

  return gamdomDraw(serverSeed, clientSeed, nonce, MINES_TILE_COUNT, mineCount, 0);
}
