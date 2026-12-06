import { KENO_LIMITS } from "../../games/keno/index.ts";
import { gamdomDraw } from "./draw.ts";

export const GAMDOM_KENO_V1 = {
  id: "gamdom-keno-v1", operator: "gamdom", game: "keno", algorithmVersion: "v1", status: "verified",
} as const;

export function gamdomKenoDraw(serverSeed: string, clientSeed: string, nonce: number): Promise<number[]> {
  return gamdomDraw(serverSeed, clientSeed, nonce, KENO_LIMITS.numbers, KENO_LIMITS.drawn, 1);
}
