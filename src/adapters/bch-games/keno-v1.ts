import { bchGamesDraw } from "./draw.ts";
import { KENO_LIMITS } from "../../games/keno/index.ts";

export const BCH_GAMES_KENO_V1 = {
  id: "bch-games-keno-v1", operator: "bch-games", game: "keno",
  algorithmVersion: "v1", status: "verified",
} as const;

/** Returns the ten drawn numbers in order, using the one-based board labels. */
export async function bchGamesKenoDraw(serverSeed: string, clientSeed: string, nonce: number): Promise<number[]> {
  const tiles = await bchGamesDraw(serverSeed, clientSeed, nonce, KENO_LIMITS.numbers, KENO_LIMITS.drawn);
  return tiles.map(tile => tile + 1);
}
