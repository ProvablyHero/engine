import { KENO_LIMITS } from "../../games/keno/index.ts";
import { duelShuffle } from "./shuffle.ts";

export const DUEL_KENO_V1 = {
  id: "duel-keno-v1", operator: "duel", game: "keno", algorithmVersion: "v1", status: "verified",
} as const;

export async function duelKenoDraw(serverSeed: string, clientSeed: string, nonce: number): Promise<number[]> {
  const board = await duelShuffle(serverSeed, clientSeed, nonce, KENO_LIMITS.numbers);
  return board.slice(0, KENO_LIMITS.drawn).map(tile => tile + 1);
}
