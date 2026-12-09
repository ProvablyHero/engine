import { floats } from "../../core/floats.ts";
import { KENO_LIMITS } from "../../games/keno/index.ts";

export const BCH_GAMES_KENO_V1 = {
  id: "bch-games-keno-v1", operator: "bch-games", game: "keno",
  algorithmVersion: "v1", status: "verified",
} as const;

/** Returns the ten drawn numbers in order, using the one-based board labels. */
export async function bchGamesKenoDraw(serverSeed: string, clientSeed: string, nonce: number): Promise<number[]> {
  const fractions = await floats(serverSeed, clientSeed, nonce, KENO_LIMITS.drawn);
  const remaining = Array.from({ length: KENO_LIMITS.numbers }, (_, index) => index + 1);
  return fractions.map(fraction => {
    const index = Math.floor(fraction * remaining.length);
    const [number] = remaining.splice(index, 1);
    return number;
  });
}
