import { floats } from "../../core/floats.ts";

export const SHUFFLE_MINES_V1 = {
  id: "shuffle-mines-v1",
  operator: "shuffle",
  game: "mines",
  algorithmVersion: "v1",
  status: "verified",
} as const;

export const SHUFFLE_MINES_LIMITS = { tiles: 25, min: 1, max: 24 } as const;

/** Returns zero-based positions in draw order, matching the disclosed layout array. */
export async function shuffleMinesPositions(serverSeed: string, clientSeed: string, nonce: number, mineCount: number): Promise<number[]> {
  const { tiles, min, max } = SHUFFLE_MINES_LIMITS;
  if (!Number.isInteger(mineCount) || mineCount < min || mineCount > max) throw new RangeError("Shuffle mine count must be 1 to 24");
  const remaining = Array.from({ length: tiles }, (_, tile) => tile);
  const fractions = await floats(serverSeed, clientSeed, nonce, mineCount);
  return fractions.map(fraction => remaining.splice(Math.floor(fraction * remaining.length), 1)[0]);
}
