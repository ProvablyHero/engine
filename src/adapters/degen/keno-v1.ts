import { degenDraw } from "./draw.ts";
import { KENO_LIMITS } from "../../games/keno/index.ts";

export const DEGEN_KENO_V1 = {
  id: "degen-keno-v1", operator: "degen", game: "keno",
  algorithmVersion: "v1", status: "verified",
} as const;

export const DEGEN_KENO_POOLS = [40, 50, 60, 70, 80] as const;
export type DegenKenoPool = typeof DEGEN_KENO_POOLS[number];

/** Returns the ten drawn numbers in the sorted order used by the bet API. */
export async function degenKenoDraw(serverSeed: string, clientSeed: string, nonce: number, poolSize: DegenKenoPool): Promise<number[]> {
  if (!DEGEN_KENO_POOLS.includes(poolSize)) throw new RangeError("Invalid Degen Keno pool size");
  const positions = await degenDraw(serverSeed, clientSeed, nonce, poolSize, KENO_LIMITS.drawn);
  return positions.map(position => position + 1);
}
