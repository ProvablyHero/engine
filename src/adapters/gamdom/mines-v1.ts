import { MINES_TILE_COUNT } from "../../games/mines/index.ts";
import { gamdomSeedDigest } from "./seed.ts";

export const GAMDOM_MINES_V1 = {
  id: "gamdom-mines-v1", operator: "gamdom", game: "mines", algorithmVersion: "v1", status: "verified",
} as const;

/** Returns mine positions in draw order. Cell zero is at the top left; indices run across each row. */
export async function gamdomMinesPositions(serverSeed: string, clientSeed: string, nonce: number, mineCount: number): Promise<number[]> {
  if (!Number.isInteger(mineCount) || mineCount < 1 || mineCount >= MINES_TILE_COUNT) {
    throw new RangeError("Gamdom mine count must be 1 to 24");
  }

  const hex = await gamdomSeedDigest(serverSeed, clientSeed, nonce);
  const remaining = Array.from({ length: MINES_TILE_COUNT }, (_, tile) => tile);
  const positions: number[] = [];
  for (let offset = 0; offset < mineCount * 4; offset += 4) {
    const word = Number.parseInt(hex.slice(offset, offset + 4), 16);
    const index = Math.floor(word * remaining.length / 65_536);
    positions.push(remaining[index]);
    remaining[index] = remaining[remaining.length - 1];
    remaining.pop();
  }
  return positions;
}
