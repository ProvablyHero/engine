import { floats } from "../../core/floats.ts";
import { KENO_LIMITS } from "../../games/keno/index.ts";

export const SHUFFLE_KENO_V1 = {
  id: "shuffle-keno-v1", operator: "shuffle", game: "keno", algorithmVersion: "v1", status: "verified",
} as const;
export { KENO_LIMITS };

export async function shuffleKenoDraw(serverSeed: string, clientSeed: string, nonce: number): Promise<number[]> {
  const available = Array.from({ length: KENO_LIMITS.numbers }, (_, i) => i + 1);
  const fractions = await floats(serverSeed, clientSeed, nonce, KENO_LIMITS.drawn);
  return fractions.map(fraction => available.splice(Math.floor(fraction * available.length), 1)[0]);
}
